import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { motion } from "framer-motion";
import { Pause, Play, LogIn, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";

export default function FacialExpression() {
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [expression, setExpression] = useState("neutral");
  const [currentId, setCurrentId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const songs = [
    {
      _id: "1",
      title: "Happy Vibes",
      artist: "Demo Artist",
      mood: "happy",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    },
    {
      _id: "2",
      title: "Calm Mood",
      artist: "Demo Artist",
      mood: "neutral",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    },
    {
      _id: "3",
      title: "Sad Moments",
      artist: "Demo Artist",
      mood: "sad",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    },
    {
      _id: "4",
      title: "Energy Boost",
      artist: "Demo Artist",
      mood: "angry",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    },
    {
      _id: "5",
      title: "Surprise Beat",
      artist: "Demo Artist",
      mood: "surprised",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    },
    {
      _id: "6",
      title: "Fearless",
      artist: "Demo Artist",
      mood: "fearful",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    },
    {
      _id: "7",
      title: "Fresh Start",
      artist: "Demo Artist",
      mood: "disgusted",
      audioFile: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    },
  ];

  const filterSongs = songs.filter((s) => s.mood === expression);

  useEffect(() => {
    const load = async () => {
      const MODEL_URL = "/models";
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
      setModelsLoaded(true);

      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    };

    load().catch(console.error);
  }, []);

  const handleClick = async () => {
    if (!modelsLoaded || !videoRef.current) return;

    const detection = await faceapi
      .detectSingleFace(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      )
      .withFaceExpressions();

    if (detection) {
      const mood = Object.entries(detection.expressions).sort(
        (a, b) => b[1] - a[1]
      )[0][0];
      setExpression(mood);
    }
  };

  const handlePlay = (song) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentId === song._id) {
      if (audio.paused) audio.play();
      else audio.pause();
    } else {
      audio.src = song.audioFile;
      setCurrentId(song._id);
      audio.play();
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9ff] p-8">
      <div className="flex justify-between items-center mb-6">
  <h1 className="text-2xl font-bold">🎧 Moody Player</h1>

  <div className="flex gap-3">
    <Link to="/login">
      <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
        <LogIn size={18} />
        Login
      </button>
    </Link>

    <Link to="/register">
      <button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg">
        <UserPlus size={18} />
        Register
      </button>
    </Link>
  </div>
</div>

      <div className="flex gap-10 items-center">
        <video
          ref={videoRef}
          autoPlay
          muted
          className="w-80 rounded-xl shadow"
        />

        <div>
          <button
            onClick={handleClick}
            className="bg-purple-600 text-white px-5 py-2 rounded-lg"
          >
            Start Listening
          </button>

          <p className="mt-4">
            <b>Detected Mood:</b> {expression}
          </p>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">Recommended Tracks</h2>

        {filterSongs.length === 0 ? (
          <p>No songs found for this mood.</p>
        ) : (
          filterSongs.map((song) => {
            const playing = currentId === song._id && isPlaying;
            return (
              <motion.div
                key={song._id}
                whileHover={{ scale: 1.02 }}
                className="flex justify-between items-center bg-white shadow rounded-lg p-4 mb-3"
              >
                <div>
                  <p className="font-semibold">{song.title}</p>
                  <p className="text-gray-500 text-sm">{song.artist}</p>
                </div>

                <button
                  onClick={() => handlePlay(song)}
                  className="bg-green-500 text-white rounded-full w-14 h-14 flex items-center justify-center"
                >
                  {playing ? <Pause size={24} /> : <Play size={24} />}
                </button>
              </motion.div>
            );
          })
        )}
      </div>

      <audio
        ref={audioRef}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}

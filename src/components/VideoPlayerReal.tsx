import React, { useState, useEffect, useRef } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { ArrowLeft, Play, Pause, Volume2, VolumeX, RotateCcw, CheckCircle, XCircle, Maximize } from "lucide-react";

interface Quiz {
  id: string;
  timestamp: number; // seconds into video
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface VideoPlayerRealProps {
  moduleId: string;
  onComplete: (moduleId: string, quizScores: number[]) => void;
  onBack: () => void;
}

const MODULE_DATA: Record<string, {
  title: string;
  videoUrl: string; // This would be your actual video URL
  duration: number;
  quizzes: Quiz[];
  thumbnail?: string;
}> = {
  module1: {
    title: 'Introduction to HACCP',
    // Replace with your actual video URL when available
    videoUrl: '/videos/haccp-intro.mp4', // or 'https://vimeo.com/your-video-id'
    thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 900, // 15 minutes in seconds
    quizzes: [
      {
        id: 'q1',
        timestamp: 180, // 3 minutes
        question: 'How many HACCP principles are there in total?',
        options: ['5', '7', '9', '12'],
        correctAnswer: 1,
        explanation: 'There are 7 HACCP principles that form the foundation of food safety management systems.'
      },
      {
        id: 'q2',
        timestamp: 450, // 7.5 minutes
        question: 'What does HACCP stand for?',
        options: [
          'Hazard Analysis Critical Control Points',
          'Health and Care Control Procedures',
          'Hygiene Assessment and Control Plan',
          'Health Analysis and Critical Checkpoints'
        ],
        correctAnswer: 0,
        explanation: 'HACCP stands for Hazard Analysis and Critical Control Points, a systematic approach to food safety.'
      },
      {
        id: 'q3',
        timestamp: 720, // 12 minutes
        question: 'Which is the first step in developing a HACCP plan?',
        options: [
          'Establish critical limits',
          'Conduct hazard analysis',
          'Establish monitoring procedures',
          'Verify the system'
        ],
        correctAnswer: 1,
        explanation: 'Conducting a hazard analysis is the first step, where you identify potential biological, chemical, and physical hazards.'
      }
    ]
  },
  // Add other modules with their video URLs...
};

export function VideoPlayerReal({ moduleId, onComplete, onBack }: VideoPlayerRealProps) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [quizScores, setQuizScores] = useState<number[]>([]);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<string>>(new Set());
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const module = MODULE_DATA[moduleId];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const time = Math.floor(video.currentTime);
      setCurrentTime(time);
      
      // Check for quizzes at current timestamp
      const quiz = module.quizzes.find(q => 
        Math.abs(q.timestamp - time) <= 1 && !answeredQuizzes.has(q.id)
      );
      
      if (quiz) {
        video.pause();
        setCurrentQuiz(quiz);
        setShowQuiz(true);
        setIsPlaying(false);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    
    const handleEnded = () => {
      setIsPlaying(false);
      if (answeredQuizzes.size === module.quizzes.length) {
        onComplete(moduleId, quizScores);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [module.quizzes, answeredQuizzes, moduleId, onComplete, quizScores]);

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    const video = videoRef.current;
    if (!video) return;

    setVolume(newVolume);
    video.volume = newVolume;
    setIsMuted(newVolume === 0);
  };

  const handleMuteToggle = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const handleSeek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = time;
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  const handleQuizAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    const correct = answerIndex === currentQuiz!.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    const score = correct ? 100 : 0;
    setQuizScores([...quizScores, score]);
    setAnsweredQuizzes(new Set([...answeredQuizzes, currentQuiz!.id]));
  };

  const handleQuizContinue = () => {
    setShowQuiz(false);
    setCurrentQuiz(null);
    setSelectedAnswer(null);
    setShowResult(false);
    
    const video = videoRef.current;
    if (video) {
      video.play();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  if (!module) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p>Module not found</p>
            <Button onClick={onBack} className="mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="p-0 h-auto font-normal text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="mb-2">{module.title}</h1>
          <p className="text-muted-foreground">
            Duration: {formatTime(duration)} • 
            Progress: {Math.round(progress)}% • 
            Quizzes: {answeredQuizzes.size}/{module.quizzes.length} completed
          </p>
        </div>

        {/* Video Player */}
        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden group">
                {/* HTML5 Video Element */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  poster={module.thumbnail}
                  preload="metadata"
                  playsInline
                >
                  <source src={module.videoUrl} type="video/mp4" />
                  <p>Your browser doesn't support video playback.</p>
                </video>
                
                {/* Video Controls Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300">
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <Progress value={progress} className="bg-white/20 h-1" />
                    </div>
                    
                    {/* Controls */}
                    <div className="flex items-center justify-between text-white">
                      <div className="flex items-center space-x-4">
                        <Button
                          onClick={handlePlayPause}
                          size="sm"
                          variant="ghost"
                          className="text-white hover:bg-white/20"
                        >
                          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </Button>
                        
                        <Button
                          onClick={() => handleSeek(Math.max(0, currentTime - 10))}
                          size="sm"
                          variant="ghost"
                          className="text-white hover:bg-white/20"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                        
                        <Button
                          onClick={handleMuteToggle}
                          size="sm"
                          variant="ghost"
                          className="text-white hover:bg-white/20"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </Button>
                        
                        <span className="text-sm font-mono">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>
                      
                      <Button
                        onClick={handleFullscreen}
                        size="sm"
                        variant="ghost"
                        className="text-white hover:bg-white/20"
                      >
                        <Maximize className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Play Button Overlay (when paused) */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button
                      onClick={handlePlayPause}
                      size="lg"
                      className="bg-green-600 hover:bg-green-700 rounded-full w-16 h-16"
                    >
                      <Play className="w-8 h-8 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quiz Progress */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Quiz Progress</CardTitle>
              <CardDescription>
                Interactive quizzes appear during the video to test your understanding
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {module.quizzes.map((quiz, index) => (
                  <Badge 
                    key={quiz.id}
                    variant={answeredQuizzes.has(quiz.id) ? "default" : "outline"}
                    className={answeredQuizzes.has(quiz.id) ? "bg-green-600" : ""}
                  >
                    Quiz {index + 1} {answeredQuizzes.has(quiz.id) && <CheckCircle className="w-3 h-3 ml-1" />}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quiz Modal */}
      {showQuiz && currentQuiz && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline">Quiz Time!</Badge>
                <Badge>Question {module.quizzes.findIndex(q => q.id === currentQuiz.id) + 1} of {module.quizzes.length}</Badge>
              </div>
              <CardTitle>{currentQuiz.question}</CardTitle>
            </CardHeader>
            <CardContent>
              {!showResult ? (
                <div className="space-y-3">
                  {currentQuiz.options.map((option, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full text-left justify-start h-auto p-4"
                      onClick={() => handleQuizAnswer(index)}
                    >
                      <span className="mr-3 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-sm">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {option}
                    </Button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <div className="flex items-center space-x-2 mb-2">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className={`font-semibold ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                        {isCorrect ? 'Correct!' : 'Incorrect'}
                      </span>
                    </div>
                    <p className={isCorrect ? 'text-green-700' : 'text-red-700'}>
                      {currentQuiz.explanation}
                    </p>
                  </div>
                  
                  <Button 
                    onClick={handleQuizContinue} 
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Continue Video
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
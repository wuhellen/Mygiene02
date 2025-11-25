import React, { useState, useEffect, useRef } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { ArrowLeft, Play, Pause, Volume2, VolumeX, RotateCcw, CheckCircle, XCircle } from "lucide-react";
import { ImageWithFallback } from './components/figma/ImageWithFallback';

interface Quiz {
  id: string;
  timestamp: number; // seconds into video
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface VideoPlayerProps {
  moduleId: string;
  onComplete: (moduleId: string, quizScores: number[]) => void;
  onBack: () => void;
}

const MODULE_DATA: Record<string, {
  title: string;
  videoUrl: string;
  duration: number;
  quizzes: Quiz[];
}> = {
  module1: {
    title: 'Introduction to HACCP',
    videoUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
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
  module2: {
    title: 'Personal Hygiene',
    videoUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 720, // 12 minutes
    quizzes: [
      {
        id: 'q1',
        timestamp: 180,
        question: 'How long should you wash your hands for effective cleaning?',
        options: ['10 seconds', '15 seconds', '20 seconds', '30 seconds'],
        correctAnswer: 2,
        explanation: 'Hands should be washed for at least 20 seconds with warm water and soap to effectively remove bacteria and contaminants.'
      },
      {
        id: 'q2',
        timestamp: 420,
        question: 'When must food handlers wash their hands?',
        options: [
          'Only before starting work',
          'Only after using the restroom',
          'Before and after handling food, after using restroom, after touching face',
          'Only when hands look dirty'
        ],
        correctAnswer: 2,
        explanation: 'Hand washing is required before and after handling food, after using restroom, after touching face, hair, or any contaminated surface.'
      }
    ]
  },
  module3: {
    title: 'Food Contamination',
    videoUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 1080, // 18 minutes
    quizzes: [
      {
        id: 'q1',
        timestamp: 300,
        question: 'What are the three main types of food contamination?',
        options: [
          'Hot, cold, frozen',
          'Biological, chemical, physical',
          'Natural, artificial, processed',
          'Fresh, cooked, raw'
        ],
        correctAnswer: 1,
        explanation: 'The three main types of contamination are biological (bacteria, viruses), chemical (cleaning products, pesticides), and physical (glass, metal, hair).'
      },
      {
        id: 'q2',
        timestamp: 600,
        question: 'Which is the most common cause of foodborne illness?',
        options: ['Chemical contamination', 'Physical contamination', 'Biological contamination', 'Temperature abuse'],
        correctAnswer: 2,
        explanation: 'Biological contamination from bacteria, viruses, and parasites is the most common cause of foodborne illness.'
      }
    ]
  },
  module4: {
    title: 'Temperature Control',
    videoUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 1200, // 20 minutes
    quizzes: [
      {
        id: 'q1',
        timestamp: 240,
        question: 'What is the temperature danger zone?',
        options: ['0°C to 5°C', '5°C to 63°C', '63°C to 75°C', '75°C to 100°C'],
        correctAnswer: 1,
        explanation: 'The danger zone is 5°C to 63°C where bacteria multiply rapidly. Food should not remain in this temperature range for more than 4 hours total.'
      },
      {
        id: 'q3',
        timestamp: 900,
        question: 'What is the minimum core temperature for reheating food?',
        options: ['63°C', '70°C', '75°C', '82°C'],
        correctAnswer: 2,
        explanation: 'Food must be reheated to a minimum core temperature of 75°C to ensure harmful bacteria are destroyed.'
      }
    ]
  },
  module5: {
    title: 'Cleaning & Sanitization',
    videoUrl: 'https://images.unsplash.com/photo-1584515933487-779824d29309?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 960, // 16 minutes
    quizzes: [
      {
        id: 'q1',
        timestamp: 300,
        question: 'What is the difference between cleaning and sanitizing?',
        options: [
          'They are the same thing',
          'Cleaning removes dirt, sanitizing reduces bacteria',
          'Sanitizing removes dirt, cleaning reduces bacteria',
          'Cleaning is for equipment, sanitizing is for hands'
        ],
        correctAnswer: 1,
        explanation: 'Cleaning removes visible dirt and debris, while sanitizing reduces bacteria to safe levels. Both steps are necessary.'
      }
    ]
  },
  module6: {
    title: 'Record Keeping & Documentation',
    videoUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    duration: 840, // 14 minutes
    quizzes: [
      {
        id: 'q1',
        timestamp: 420,
        question: 'How long should HACCP records be kept?',
        options: ['1 month', '6 months', '1 year', '2 years'],
        correctAnswer: 3,
        explanation: 'HACCP records should be kept for at least 2 years to demonstrate ongoing compliance with food safety regulations.'
      }
    ]
  }
};

export function VideoPlayer({ moduleId, onComplete, onBack }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [quizScores, setQuizScores] = useState<number[]>([]);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<string>>(new Set());
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const module = MODULE_DATA[moduleId];

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          
          // Check for quizzes at current timestamp
          const quiz = module.quizzes.find(q => 
            q.timestamp === newTime && !answeredQuizzes.has(q.id)
          );
          
          if (quiz) {
            setCurrentQuiz(quiz);
            setShowQuiz(true);
            setIsPlaying(false);
          }
          
          // Check if video is complete
          if (newTime >= module.duration) {
            setIsPlaying(false);
            handleVideoComplete();
          }
          
          return newTime;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, module.quizzes, answeredQuizzes, module.duration]);

  const handleVideoComplete = () => {
    // Check if all quizzes were answered
    if (answeredQuizzes.size === module.quizzes.length) {
      onComplete(moduleId, quizScores);
    }
  };

  const handleQuizAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    const correct = answerIndex === currentQuiz!.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    // Add score (100 for correct, 0 for incorrect)
    const score = correct ? 100 : 0;
    setQuizScores([...quizScores, score]);
    setAnsweredQuizzes(new Set([...answeredQuizzes, currentQuiz!.id]));
  };

  const handleQuizContinue = () => {
    setShowQuiz(false);
    setCurrentQuiz(null);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsPlaying(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (currentTime / module.duration) * 100;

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
            Duration: {formatTime(module.duration)} • 
            Progress: {Math.round(progress)}% • 
            Quizzes: {answeredQuizzes.size}/{module.quizzes.length} completed
          </p>
        </div>

        {/* Video Player */}
        <div className="max-w-4xl mx-auto">
          <Card className="mb-6">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
                {/* Video thumbnail/placeholder */}
                <ImageWithFallback
                  src={module.videoUrl}
                  alt={module.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Video overlay */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="mb-4">
                      <h3 className="text-xl font-semibold mb-2">{module.title}</h3>
                      <p className="text-sm opacity-90">Interactive HACCP Training Video</p>
                    </div>
                    
                    {!isPlaying && currentTime === 0 && (
                      <Button 
                        onClick={() => setIsPlaying(true)}
                        size="lg"
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Play className="w-6 h-6 mr-2" />
                        Start Training
                      </Button>
                    )}
                    
                    {currentTime > 0 && (
                      <div className="space-y-4">
                        <div className="text-2xl font-mono">
                          {formatTime(currentTime)} / {formatTime(module.duration)}
                        </div>
                        <div className="flex items-center space-x-4 justify-center">
                          <Button
                            onClick={() => setCurrentTime(Math.max(0, currentTime - 30))}
                            variant="secondary"
                            size="sm"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => setIsPlaying(!isPlaying)}
                            size="lg"
                          >
                            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                          </Button>
                          <Button
                            onClick={() => setIsMuted(!isMuted)}
                            variant="secondary"
                            size="sm"
                          >
                            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 bg-black/20 p-4">
                  <Progress value={progress} className="bg-white/20" />
                </div>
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
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import { BookOpen, Lock, CheckCircle } from 'lucide-react';

const Learning = () => {
  const lessons = [
    {
      id: 1,
      title: 'What is Blockchain?',
      description: 'Learn the fundamentals of blockchain technology',
      difficulty: 'Beginner',
      duration: '10 min',
      isCompleted: false,
      isLocked: false
    },
    {
      id: 2,
      title: 'How Blocks Work',
      description: 'Understand how blocks are created and linked',
      difficulty: 'Beginner',
      duration: '15 min',
      isCompleted: false,
      isLocked: false
    },
    {
      id: 3,
      title: 'Cryptography Basics',
      description: 'Learn about hashing, encryption, and digital signatures',
      difficulty: 'Intermediate',
      duration: '20 min',
      isCompleted: false,
      isLocked: false
    },
    {
      id: 4,
      title: 'Mining and Consensus',
      description: 'Explore proof-of-work and other consensus mechanisms',
      difficulty: 'Intermediate',
      duration: '25 min',
      isCompleted: false,
      isLocked: true
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Learning Path
          </h1>
          <p className="text-text-secondary mb-8">
            Structured lessons to master blockchain concepts
          </p>

          <div className="space-y-4">
            {lessons.map((lesson) => (
              <Card
                key={lesson.id}
                className={`${
                  lesson.isLocked ? 'opacity-60' : 'hover:scale-105'
                } transition-transform cursor-pointer`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    lesson.isCompleted 
                      ? 'bg-accent-green' 
                      : lesson.isLocked 
                        ? 'bg-text-secondary' 
                        : 'bg-accent-blue'
                  }`}>
                    {lesson.isLocked ? (
                      <Lock size={24} className="text-white" />
                    ) : lesson.isCompleted ? (
                      <CheckCircle size={24} className="text-white" />
                    ) : (
                      <BookOpen size={24} className="text-white" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-text-primary">
                        {lesson.title}
                      </h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        lesson.difficulty === 'Beginner' 
                          ? 'bg-accent-green/20 text-accent-green'
                          : 'bg-accent-gold/20 text-accent-gold'
                      }`}>
                        {lesson.difficulty}
                      </span>
                    </div>
                    <p className="text-text-secondary mb-2">{lesson.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-text-secondary">
                      <span>⏱️ {lesson.duration}</span>
                      {lesson.isCompleted && (
                        <span className="text-accent-green">✓ Completed</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-8 bg-accent-blue/10 border-accent-blue/50">
            <h3 className="text-lg font-bold text-text-primary mb-2">
              Learning Progress
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Completed</span>
                <span className="text-text-primary font-semibold">0 / {lessons.length}</span>
              </div>
              <div className="w-full bg-bg-secondary rounded-full h-2">
                <div 
                  className="bg-accent-green h-2 rounded-full transition-all"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Learning;


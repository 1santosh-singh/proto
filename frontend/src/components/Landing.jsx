import { Github, ArrowRight, Star, Code, Clock, MessageCircle, Target } from 'lucide-react';

const Landing = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Github className="h-8 w-8" />
              <span className="text-2xl font-bold">DevPilot OSS</span>
            </div>
            <div className="bg-black text-white px-3 py-1 text-sm font-bold">
              FREE
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 animate-fadeIn">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold mb-6">
            Make your first contribution
          </h1>
          <p className="text-xl sm:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto">
            AI finds beginner-friendly GitHub issues and guides you step-by-step through your first open-source contribution
          </p>
          <button
            onClick={onGetStarted}
            className="bg-black text-white px-8 py-4 text-xl font-bold border-2 border-black hover:bg-white hover:text-black transition-colors duration-200 inline-flex items-center space-x-2"
          >
            <span>Start now</span>
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-black text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <div className="text-4xl font-bold mb-2">4.5M</div>
              <div className="text-lg">Developers join annually</div>
            </div>
            <div className="animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <div className="text-4xl font-bold mb-2">73%</div>
              <div className="text-lg">Quit after first try</div>
            </div>
            <div className="animate-slideUp" style={{ animationDelay: '0.3s' }}>
              <div className="text-4xl font-bold mb-2">5min</div>
              <div className="text-lg">To find perfect match</div>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold text-center mb-16">The Problem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <MessageCircle className="h-16 w-16 mx-auto mb-6" />
              <h3 className="text-xl font-bold mb-4">Finding beginner-friendly issues is impossible</h3>
              <p className="text-gray-600">
                Thousands of issues, but which ones are actually suitable for first-time contributors?
              </p>
            </div>
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <Target className="h-16 w-16 mx-auto mb-6" />
              <h3 className="text-xl font-bold mb-4">No guidance on where to start</h3>
              <p className="text-gray-600">
                Even when you find an issue, you're left wondering what files to change and how to approach it.
              </p>
            </div>
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.3s' }}>
              <Code className="h-16 w-16 mx-auto mb-6" />
              <h3 className="text-xl font-bold mb-4">Fear of rejection stops you</h3>
              <p className="text-gray-600">
                Worried your code isn't good enough? Afraid of making mistakes in public?
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-bold text-center mb-16">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <div className="bg-black text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-bold mb-4">Paste URL</h3>
              <p className="text-gray-600">
                Share the GitHub repository you want to contribute to
              </p>
            </div>
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <div className="bg-black text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-bold mb-4">Pick issue</h3>
              <p className="text-gray-600">
                AI analyzes and shows you the perfect beginner-friendly issues
              </p>
            </div>
            <div className="text-center animate-slideUp" style={{ animationDelay: '0.3s' }}>
              <div className="bg-black text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-bold mb-4">Get guidance</h3>
              <p className="text-gray-600">
                Step-by-step AI mentor guides you through the entire process
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="border-4 border-black p-12 text-center animate-fadeIn">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Ready to make your mark on open source?
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Join thousands of developers who started their open-source journey with confidence
            </p>
            <button
              onClick={onGetStarted}
              className="bg-black text-white px-8 py-4 text-xl font-bold border-2 border-black hover:bg-white hover:text-black transition-colors duration-200 inline-flex items-center space-x-2"
            >
              <span>Start your first contribution</span>
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-black py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-600">Built for first-time contributors</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
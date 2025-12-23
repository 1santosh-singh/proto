import { useState } from 'react';
import Landing from './components/Landing';
import RepoInput from './components/RepoInput';
import IssueDashboard from './components/IssueDashboard';
import MentorChat from './components/MentorChat';
import { analyzeRepository } from './services/apiService';

function App() {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [analysis, setAnalysis] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const handleGetStarted = () => {
    setCurrentScreen('input');
  };

  const handleAnalyze = async (repoUrl) => {
    try {
      const analysisData = await analyzeRepository(repoUrl);
      setAnalysis(analysisData);
      setCurrentScreen('dashboard');
    } catch (error) {
      throw error; // Re-throw to let RepoInput handle the error display
    }
  };

  const handleSelectIssue = (issue) => {
    setSelectedIssue(issue);
    setCurrentScreen('chat');
  };

  const handleBackToDashboard = () => {
    setSelectedIssue(null);
    setCurrentScreen('dashboard');
  };

  return (
    <div className="App">
      {currentScreen === 'landing' && (
        <Landing onGetStarted={handleGetStarted} />
      )}
      
      {currentScreen === 'input' && (
        <RepoInput onAnalyze={handleAnalyze} />
      )}
      
      {currentScreen === 'dashboard' && analysis && (
        <IssueDashboard 
          analysis={analysis} 
          onSelectIssue={handleSelectIssue} 
        />
      )}
      
      {currentScreen === 'chat' && selectedIssue && (
        <MentorChat 
          issue={selectedIssue} 
          onBack={handleBackToDashboard} 
        />
      )}
    </div>
  );
}

export default App;
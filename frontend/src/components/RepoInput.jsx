import { useState } from 'react';
import { Github, Loader, AlertCircle } from 'lucide-react';

const RepoInput = ({ onAnalyze }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const exampleRepos = [
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode',
    'https://github.com/vercel/next.js'
  ];

  const validateGitHubUrl = (url) => {
    const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return githubUrlPattern.test(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!repoUrl.trim()) {
      setError('Please enter a GitHub repository URL');
      return;
    }

    if (!validateGitHubUrl(repoUrl)) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/username/repository)');
      return;
    }

    setLoading(true);
    try {
      await onAnalyze(repoUrl);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (exampleUrl) => {
    setRepoUrl(exampleUrl);
    setError('');
  };

  const handleInputChange = (e) => {
    setRepoUrl(e.target.value);
    if (error) {
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full animate-fadeIn">
        <div className="text-center mb-8">
          <Github className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-3xl font-bold">Analyze repository</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              value={repoUrl}
              onChange={handleInputChange}
              placeholder="https://github.com/username/repository"
              className="w-full px-4 py-3 border-2 border-black text-lg focus:outline-none focus:ring-0 disabled:bg-gray-100 disabled:cursor-not-allowed"
              disabled={loading}
            />
            {error && (
              <div className="mt-2 flex items-center space-x-2 text-red-600">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">{error}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-3 text-lg font-bold border-2 border-black hover:bg-white hover:text-black transition-colors duration-200 disabled:bg-gray-400 disabled:border-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400 disabled:hover:text-white flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <span>Analyze repository</span>
            )}
          </button>
        </form>

        <div className="mt-8">
          <p className="text-center text-gray-600 mb-4">Try an example:</p>
          <div className="space-y-2">
            {exampleRepos.map((example, index) => (
              <button
                key={index}
                onClick={() => handleExampleClick(example)}
                disabled={loading}
                className="w-full text-left px-4 py-2 border border-gray-300 hover:border-black hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {example.replace('https://github.com/', '')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepoInput;
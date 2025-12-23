import { Star, Code, Clock, GitPullRequest, Lightbulb } from 'lucide-react';

const IssueDashboard = ({ analysis, onSelectIssue }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-green-100 text-green-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white border-b-2 border-black z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl font-bold">{analysis.repoName}</h1>
              <p className="text-gray-600 mt-1">{analysis.repoDescription}</p>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4" />
                <span>{formatNumber(analysis.stars)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Code className="h-4 w-4" />
                <span>{analysis.language}</span>
              </div>
              <div className="bg-black text-white px-2 py-1 text-xs font-bold">
                {analysis.beginnerIssues.length} ISSUES
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Issues Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-8">Perfect issues for you</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {analysis.beginnerIssues.map((issue, index) => (
              <div
                key={issue.id}
                className="border-2 border-black p-6 hover:bg-gray-50 cursor-pointer transition-colors duration-200 animate-slideUp"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => onSelectIssue(issue)}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2 py-1 text-xs font-bold ${getDifficultyColor(issue.difficulty)}`}>
                    {issue.difficulty}
                  </span>
                  <span className="text-gray-500 text-sm">#{issue.number}</span>
                </div>
                
                <h3 className="text-lg font-bold mb-4 leading-tight">
                  {issue.title}
                </h3>
                
                <div className="space-y-2 mb-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>{issue.estimatedTime}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Code className="h-4 w-4" />
                    <span>{issue.skillsRequired.join(', ')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <GitPullRequest className="h-4 w-4" />
                    <span>{issue.existingPRs} existing PRs</span>
                  </div>
                </div>
                
                <div className="border-t border-gray-200 pt-4 mb-4">
                  <p className="text-sm text-gray-700 line-clamp-3">
                    {issue.reason}
                  </p>
                </div>
                
                <button className="w-full bg-black text-white py-2 text-sm font-bold hover:bg-gray-800 transition-colors duration-200">
                  Get AI guidance
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tips Section */}
        <div className="border-4 border-black p-8 animate-fadeIn">
          <div className="flex items-center space-x-3 mb-6">
            <Lightbulb className="h-6 w-6" />
            <h2 className="text-2xl font-bold">Tips for success</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.mentorTips.map((tip, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-sm text-gray-700">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDashboard;
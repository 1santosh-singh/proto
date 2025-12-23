export const mockRepoAnalysis = {
  repoName: "facebook/react",
  repoDescription: "The library for web and native user interfaces",
  stars: 228000,
  language: "JavaScript",
  beginnerIssues: [
    {
      id: 1,
      number: 28456,
      title: "Add missing TypeScript types for new hook",
      difficulty: "Easy",
      estimatedTime: "2-3 hours",
      skillsRequired: ["TypeScript", "React"],
      filesNeeded: ["packages/react/src/ReactHooks.js", "packages/react/index.d.ts"],
      reason: "This is a straightforward TypeScript definition task. The hook already exists in JavaScript, you just need to add the type definitions. Perfect for learning React's type system without touching complex logic.",
      labels: ["good first issue", "TypeScript", "help wanted"],
      existingPRs: 0,
      lastUpdated: "2024-01-15"
    },
    {
      id: 2,
      number: 28234,
      title: "Improve error message for invalid prop types",
      difficulty: "Medium",
      estimatedTime: "3-4 hours",
      skillsRequired: ["JavaScript", "React", "Error Handling"],
      filesNeeded: ["packages/react/src/ReactElementValidator.js"],
      reason: "This involves improving developer experience by making error messages clearer. You'll learn about React's internal validation system while making a meaningful contribution that helps other developers.",
      labels: ["good first issue", "developer experience", "error handling"],
      existingPRs: 1,
      lastUpdated: "2024-01-12"
    },
    {
      id: 3,
      number: 28123,
      title: "Add unit tests for new utility function",
      difficulty: "Easy",
      estimatedTime: "1-2 hours",
      skillsRequired: ["JavaScript", "Jest", "Testing"],
      filesNeeded: ["packages/shared/__tests__/ReactFeatureFlags-test.js"],
      reason: "Writing tests is a great way to understand how code works. This utility function is well-documented and the existing test patterns are clear, making it easy to follow the established conventions.",
      labels: ["good first issue", "testing", "help wanted"],
      existingPRs: 0,
      lastUpdated: "2024-01-10"
    }
  ],
  mentorTips: [
    "Read the contributing guidelines first - they contain important setup instructions",
    "Start by running the existing tests to make sure everything works on your machine",
    "Look at similar files in the codebase to understand the coding patterns",
    "Don't hesitate to ask questions in the issue comments - maintainers are helpful",
    "Make small, focused commits with clear commit messages",
    "Test your changes thoroughly before submitting the PR"
  ]
};

export const getMockMentorResponse = (userMessage) => {
  const message = userMessage.toLowerCase();
  
  if (message.includes('start') || message.includes('begin') || message.includes('first')) {
    return `Great! Let's get you started with this issue. Here's your step-by-step plan:

1. **Fork the repository** - Click the "Fork" button on the GitHub page
2. **Clone your fork** locally:
   \`git clone https://github.com/YOUR_USERNAME/react.git\`
3. **Install dependencies**:
   \`npm install\`
4. **Create a new branch**:
   \`git checkout -b fix-issue-${Math.floor(Math.random() * 10000)}\`

Once you have this setup, you'll be ready to start working on the code changes. Would you like me to walk you through the specific files you'll need to modify?`;
  }
  
  if (message.includes('file') || message.includes('where') || message.includes('which')) {
    return `For this issue, you'll be working with these specific files:

**Main file to modify:**
- \`packages/react/src/ReactHooks.js\` - This is where the main logic lives

**Test file to update:**
- \`packages/react/__tests__/ReactHooks-test.js\` - Add your test cases here

**Type definitions:**
- \`packages/react/index.d.ts\` - Update TypeScript definitions

The files are well-organized and you can find similar patterns by looking at existing hooks in the same directory. Start with the main file, then add tests, and finally update the types.`;
  }
  
  if (message.includes('test') || message.includes('verify') || message.includes('check')) {
    return `Here's how to test your changes:

**Run the test suite:**
\`npm test\` - Runs all tests
\`npm test -- --watch\` - Runs tests in watch mode

**Test specific files:**
\`npm test ReactHooks\` - Tests just the hooks

**Manual testing:**
1. Create a simple React app
2. Import and use your modified hook
3. Verify it works as expected

**Before submitting:**
- All existing tests should pass
- Add new tests for your changes
- Run the linter: \`npm run lint\`
- Check TypeScript: \`npm run flow\`

The CI will also run these checks when you submit your PR.`;
  }
  
  if (message.includes('example') || message.includes('show') || message.includes('code')) {
    return `Here's a code example for this type of change:

\`\`\`javascript
// Before (in ReactHooks.js)
export function useCustomHook(value) {
  // existing implementation
  return result;
}

// After - add proper error handling
export function useCustomHook(value) {
  if (value === null || value === undefined) {
    console.error('useCustomHook: value cannot be null or undefined');
  }
  // existing implementation
  return result;
}
\`\`\`

\`\`\`typescript
// In index.d.ts, add the type definition:
export function useCustomHook<T>(value: T): T;
\`\`\`

Follow the existing code style and patterns you see in the file. The maintainers are very consistent with their formatting and naming conventions.`;
  }
  
  if (message.includes('commit') || message.includes('push') || message.includes('pr')) {
    return `Ready to submit? Here's the process:

**1. Commit your changes:**
\`git add .\`
\`git commit -m "Fix: improve error message for useCustomHook"\`

**2. Push to your fork:**
\`git push origin your-branch-name\`

**3. Create Pull Request:**
- Go to the original repository on GitHub
- Click "New Pull Request"
- Select your branch
- Fill out the PR template completely

**PR Title format:** "Fix: [brief description]"
**Description should include:**
- What the issue was
- How you fixed it
- Any testing you did

The maintainers usually respond within a few days. Be patient and responsive to feedback!`;
  }
  
  return `I'm here to help you succeed with this contribution! I can guide you through:

• **Getting started** - setup and first steps
• **Finding files** - which files to modify
• **Testing** - how to verify your changes work
• **Code examples** - show you similar patterns
• **Submitting** - how to create a great PR

What would you like help with next? Just ask me anything about this issue or the contribution process.`;
};
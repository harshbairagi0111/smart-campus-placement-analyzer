const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY;
let genAI, model;

if (apiKey && !apiKey.includes('your_gemini')) {
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
} else {
  console.log('⚠️ GEMINI_API_KEY not set - using fallback responses');
}

// Backup question bank - 60 questions across different domains
const backupQuestionBank = {
  'Web Development': [
    { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"], correctAnswer: 0 },
    { question: "Which CSS property is used to change text color?", options: ["text-color", "font-color", "color", "text-style"], correctAnswer: 2 },
    { question: "What is the output of '2' + 2 in JavaScript?", options: ["4", "22", "NaN", "Error"], correctAnswer: 1 },
    { question: "Which HTTP method is used to retrieve data from a server?", options: ["POST", "GET", "PUT", "DELETE"], correctAnswer: 1 },
    { question: "What is the purpose of 'use strict' in JavaScript?", options: ["Enables strict mode", "Imports modules", "Creates classes", "Defines variables"], correctAnswer: 0 },
    { question: "Which HTML tag is used to include external JavaScript file?", options: ["<script>", "<js>", "<javascript>", "<link>"], correctAnswer: 0 },
    { question: "What does CSS stand for?", options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"], correctAnswer: 1 },
    { question: "Which JavaScript method is used to select an element by ID?", options: ["querySelector()", "getElementById()", "getElementsByClassName()", "findElement()"], correctAnswer: 1 },
    { question: "What is the default port for HTTP?", options: ["21", "80", "443", "8080"], correctAnswer: 1 },
    { question: "Which of these is NOT a JavaScript data type?", options: ["undefined", "boolean", "integer", "symbol"], correctAnswer: 2 },
    { question: "What is the purpose of 'localStorage' in JavaScript?", options: ["Store data on server", "Store data in browser", "Store data in cache", "Store data in memory"], correctAnswer: 1 },
    { question: "Which CSS property makes an element flexible?", options: ["display: block", "display: flex", "position: flex", "float: flex"], correctAnswer: 1 },
    { question: "What is the result of typeof null in JavaScript?", options: ["'null'", "'undefined'", "'object'", "'number'"], correctAnswer: 2 },
    { question: "Which event is triggered when a user clicks an element?", options: ["onhover", "onchange", "onclick", "onpress"], correctAnswer: 2 },
    { question: "What does API stand for?", options: ["Application Programming Interface", "Advanced Programming Interface", "Application Process Integration", "Automated Programming Interface"], correctAnswer: 0 },
    { question: "Which method removes the last element from an array?", options: ["shift()", "pop()", "push()", "splice()"], correctAnswer: 1 },
    { question: "What is the purpose of 'async/await' in JavaScript?", options: ["Handle synchronous code", "Handle asynchronous code", "Create loops", "Define functions"], correctAnswer: 1 },
    { question: "Which HTML5 tag is used to define navigation links?", options: ["<nav>", "<navigation>", "<menu>", "<links>"], correctAnswer: 0 },
    { question: "What does JSON stand for?", options: ["JavaScript Object Notation", "JavaScript Online Notation", "Java System Object Network", "JavaScript Object Network"], correctAnswer: 0 },
    { question: "Which CSS property is used for positioning elements?", options: ["align", "position", "place", "location"], correctAnswer: 1 }
  ],
  'Data Science': [
    { question: "What is the primary purpose of Pandas library?", options: ["Data visualization", "Data manipulation and analysis", "Machine learning", "Web scraping"], correctAnswer: 1 },
    { question: "Which algorithm is used for classification problems?", options: ["Linear Regression", "Logistic Regression", "K-Means", "PCA"], correctAnswer: 1 },
    { question: "What does SQL stand for?", options: ["Structured Query Language", "Simple Query Language", "System Query Language", "Standard Query Language"], correctAnswer: 0 },
    { question: "Which Python library is used for machine learning?", options: ["NumPy", "Pandas", "Scikit-learn", "Matplotlib"], correctAnswer: 2 },
    { question: "What is overfitting in machine learning?", options: ["Model performs well on training data but poorly on new data", "Model performs poorly on all data", "Model has too few parameters", "Model is too simple"], correctAnswer: 0 },
    { question: "Which metric is used to evaluate regression models?", options: ["Accuracy", "Precision", "Mean Squared Error", "F1 Score"], correctAnswer: 2 },
    { question: "What is the purpose of train-test split?", options: ["Increase data size", "Evaluate model performance on unseen data", "Reduce overfitting", "Normalize data"], correctAnswer: 1 },
    { question: "Which visualization library is commonly used in Python?", options: ["Seaborn", "React", "Django", "Flask"], correctAnswer: 0 },
    { question: "What is a confusion matrix used for?", options: ["Visualizing data", "Evaluating classification performance", "Cleaning data", "Feature selection"], correctAnswer: 1 },
    { question: "Which technique is used to handle missing data?", options: ["Normalization", "Imputation", "Standardization", "Encoding"], correctAnswer: 1 },
    { question: "What is the curse of dimensionality?", options: ["Too much data", "Data becomes sparse in high-dimensional space", "Too little data", "Data is too complex"], correctAnswer: 1 },
    { question: "Which algorithm is used for clustering?", options: ["Linear Regression", "Decision Tree", "K-Means", "Random Forest"], correctAnswer: 2 },
    { question: "What does CSV stand for?", options: ["Comma Separated Values", "Computer System Values", "Common Separated Variables", "Comma System Values"], correctAnswer: 0 },
    { question: "Which statistical measure represents the middle value?", options: ["Mean", "Mode", "Median", "Standard Deviation"], correctAnswer: 2 },
    { question: "What is feature scaling?", options: ["Adding more features", "Normalizing feature ranges", "Removing features", "Creating new features"], correctAnswer: 1 },
    { question: "Which Python library is used for deep learning?", options: ["TensorFlow", "Pandas", "NumPy", "Matplotlib"], correctAnswer: 0 },
    { question: "What is cross-validation used for?", options: ["Training models faster", "Assessing model generalization", "Reducing data size", "Feature selection"], correctAnswer: 1 },
    { question: "Which plot is best for showing distribution of data?", options: ["Bar chart", "Histogram", "Pie chart", "Line chart"], correctAnswer: 1 },
    { question: "What is regularization?", options: ["Adding more data", "Preventing overfitting by adding penalty", "Increasing model complexity", "Feature engineering"], correctAnswer: 1 },
    { question: "Which database is commonly used for big data?", options: ["SQLite", "MySQL", "MongoDB", "PostgreSQL"], correctAnswer: 2 }
  ],
  'Mobile Development': [
    { question: "Which language is used for native iOS development?", options: ["Java", "Swift", "Kotlin", "C#"], correctAnswer: 1 },
    { question: "What is React Native used for?", options: ["Web development", "Cross-platform mobile apps", "Backend development", "Database management"], correctAnswer: 1 },
    { question: "Which component is used for user input in Android?", options: ["TextView", "EditText", "Button", "Label"], correctAnswer: 1 },
    { question: "What is the purpose of Gradle in Android?", options: ["Design UI", "Build automation", "Database management", "Testing"], correctAnswer: 1 },
    { question: "Which lifecycle method is called when an activity starts?", options: ["onCreate()", "onStart()", "onResume()", "onPause()"], correctAnswer: 1 },
    { question: "What is Flutter developed by?", options: ["Apple", "Google", "Facebook", "Microsoft"], correctAnswer: 1 },
    { question: "Which language is used for native Android development?", options: ["Swift", "Kotlin", "Objective-C", "Ruby"], correctAnswer: 1 },
    { question: "What is the purpose of Xcode?", options: ["Android development", "iOS development", "Web development", "Database management"], correctAnswer: 1 },
    { question: "Which widget is used for scrollable lists in Flutter?", options: ["Column", "Row", "ListView", "Stack"], correctAnswer: 2 },
    { question: "What is an APK file?", options: ["iOS app package", "Android app package", "Web app package", "Database file"], correctAnswer: 1 },
    { question: "Which state management solution is popular in React Native?", options: ["Redux", "SQL", "MongoDB", "Firebase"], correctAnswer: 0 },
    { question: "What is the purpose of CocoaPods?", options: ["Android dependency management", "iOS dependency management", "Web dependency management", "Testing"], correctAnswer: 1 },
    { question: "Which layout is used for relative positioning in Android?", options: ["LinearLayout", "RelativeLayout", "FrameLayout", "GridLayout"], correctAnswer: 1 },
    { question: "What is hot reload in Flutter?", options: ["Restarting app", "Updating UI without losing state", "Compiling code", "Debugging"], correctAnswer: 1 },
    { question: "Which database is commonly used in mobile apps?", options: ["MySQL", "SQLite", "PostgreSQL", "Oracle"], correctAnswer: 1 },
    { question: "What is the purpose of AndroidManifest.xml?", options: ["Define app structure and permissions", "Design UI", "Store data", "Testing configuration"], correctAnswer: 0 },
    { question: "Which language is used in Xamarin?", options: ["Java", "C#", "Python", "Ruby"], correctAnswer: 1 },
    { question: "What is push notification used for?", options: ["Sending data to server", "Engaging users with messages", "Storing data", "Authentication"], correctAnswer: 1 },
    { question: "Which component handles background tasks in Android?", options: ["Activity", "Service", "BroadcastReceiver", "ContentProvider"], correctAnswer: 1 },
    { question: "What is the purpose of Storyboard in iOS?", options: ["Writing code", "Designing UI visually", "Database design", "Testing"], correctAnswer: 1 }
  ],
  'DevOps': [
    { question: "What does CI/CD stand for?", options: ["Continuous Integration/Continuous Deployment", "Code Integration/Code Deployment", "Computer Integration/Computer Deployment", "Continuous Improvement/Continuous Development"], correctAnswer: 0 },
    { question: "Which tool is used for container orchestration?", options: ["Docker", "Kubernetes", "Jenkins", "Git"], correctAnswer: 1 },
    { question: "What is Docker used for?", options: ["Version control", "Containerization", "Testing", "Monitoring"], correctAnswer: 1 },
    { question: "Which cloud platform is developed by Amazon?", options: ["Azure", "Google Cloud", "AWS", "IBM Cloud"], correctAnswer: 2 },
    { question: "What is the purpose of Ansible?", options: ["Container orchestration", "Configuration management", "Monitoring", "Version control"], correctAnswer: 1 },
    { question: "Which command is used to check Git repository status?", options: ["git check", "git status", "git log", "git info"], correctAnswer: 1 },
    { question: "What is Infrastructure as Code?", options: ["Writing infrastructure documentation", "Managing infrastructure through code", "Hardware programming", "Network coding"], correctAnswer: 1 },
    { question: "Which tool is used for monitoring?", options: ["Docker", "Prometheus", "Git", "Maven"], correctAnswer: 1 },
    { question: "What is a Docker image?", options: ["Running container", "Template for creating containers", "Dockerfile", "Volume"], correctAnswer: 1 },
    { question: "Which protocol is used for secure remote login?", options: ["FTP", "HTTP", "SSH", "Telnet"], correctAnswer: 2 },
    { question: "What is the purpose of Terraform?", options: ["Testing", "Infrastructure provisioning", "Monitoring", "Logging"], correctAnswer: 1 },
    { question: "Which Git command creates a new branch?", options: ["git new-branch", "git create-branch", "git checkout -b", "git branch-new"], correctAnswer: 2 },
    { question: "What is a load balancer used for?", options: ["Storing data", "Distributing traffic across servers", "Caching", "Security"], correctAnswer: 1 },
    { question: "Which tool is used for build automation in Java?", options: ["Docker", "Jenkins", "Maven", "Kubernetes"], correctAnswer: 2 },
    { question: "What is the purpose of ELK stack?", options: ["Container orchestration", "Logging and monitoring", "Version control", "Testing"], correctAnswer: 1 },
    { question: "Which command lists all Docker containers?", options: ["docker list", "docker ps", "docker show", "docker containers"], correctAnswer: 1 },
    { question: "What is blue-green deployment?", options: ["Color coding", "Running two identical production environments", "Testing strategy", "Security method"], correctAnswer: 1 },
    { question: "Which service is used for serverless computing in AWS?", options: ["EC2", "Lambda", "S3", "RDS"], correctAnswer: 1 },
    { question: "What is the purpose of Git?", options: ["Deployment", "Version control", "Monitoring", "Testing"], correctAnswer: 1 },
    { question: "Which tool is used for continuous integration?", options: ["Docker", "Jenkins", "Kubernetes", "Ansible"], correctAnswer: 1 }
  ],
  'AI/ML': [
    { question: "What is supervised learning?", options: ["Learning without labels", "Learning with labeled data", "Learning through rewards", "Learning by clustering"], correctAnswer: 1 },
    { question: "Which algorithm is used for regression?", options: ["K-Means", "Linear Regression", "KNN", "Decision Tree"], correctAnswer: 1 },
    { question: "What is a neural network inspired by?", options: ["Computer circuits", "Human brain", "Mathematical equations", "Statistical models"], correctAnswer: 1 },
    { question: "Which library is used for deep learning?", options: ["Pandas", "TensorFlow", "NumPy", "Matplotlib"], correctAnswer: 1 },
    { question: "What is the purpose of activation function?", options: ["Initialize weights", "Introduce non-linearity", "Normalize data", "Reduce dimensions"], correctAnswer: 1 },
    { question: "Which technique reduces overfitting?", options: ["Adding more layers", "Dropout", "Increasing epochs", "More neurons"], correctAnswer: 1 },
    { question: "What is backpropagation used for?", options: ["Forward pass", "Updating weights", "Data preprocessing", "Model evaluation"], correctAnswer: 1 },
    { question: "Which optimizer is commonly used in deep learning?", options: ["Linear", "Adam", "Quadratic", "Static"], correctAnswer: 1 },
    { question: "What is CNN used for?", options: ["Text processing", "Image processing", "Audio processing", "Tabular data"], correctAnswer: 1 },
    { question: "Which metric is used for classification accuracy?", options: ["MSE", "RMSE", "Accuracy", "R²"], correctAnswer: 2 },
    { question: "What is transfer learning?", options: ["Training from scratch", "Using pre-trained models", "Moving data between servers", "Learning transfer protocols"], correctAnswer: 1 },
    { question: "Which layer is used in RNN for sequential data?", options: ["Convolutional layer", "Recurrent layer", "Pooling layer", "Flatten layer"], correctAnswer: 1 },
    { question: "What is the purpose of gradient descent?", options: ["Increase loss", "Minimize loss function", "Normalize data", "Split data"], correctAnswer: 1 },
    { question: "Which activation function outputs values between 0 and 1?", options: ["ReLU", "Sigmoid", "Tanh", "Linear"], correctAnswer: 1 },
    { question: "What is batch normalization used for?", options: ["Increasing batch size", "Stabilizing and accelerating training", "Data augmentation", "Feature selection"], correctAnswer: 1 },
    { question: "Which algorithm is used for dimensionality reduction?", options: ["Linear Regression", "PCA", "Logistic Regression", "SVM"], correctAnswer: 1 },
    { question: "What is the purpose of loss function?", options: ["Measure model performance", "Optimize hyperparameters", "Select features", "Preprocess data"], correctAnswer: 0 },
    { question: "Which framework is developed by Facebook?", options: ["TensorFlow", "PyTorch", "Keras", "Theano"], correctAnswer: 1 },
    { question: "What is data augmentation?", options: ["Increasing data size artificially", "Reducing data size", "Cleaning data", "Normalizing data"], correctAnswer: 0 },
    { question: "Which technique is used for hyperparameter tuning?", options: ["Grid Search", "Random Forest", "K-Means", "PCA"], correctAnswer: 0 }
  ]
};

// Helper function to shuffle array
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Helper function to get random questions from backup bank
function getBackupQuestions(domain, field, count = 5) {
  // Get questions for the domain, or default to Web Development
  const domainQuestions = backupQuestionBank[domain] || backupQuestionBank['Web Development'];
  
  // Shuffle and take requested count
  const shuffled = shuffleArray(domainQuestions);
  return shuffled.slice(0, Math.min(count, shuffled.length)).map(q => ({
    ...q,
    userAnswer: null,
    isCorrect: false
  }));
}

async function generateChatResponse(history, latestMessage) {
  if (!model) throw new Error('Gemini not initialized');
  const chat = model.startChat({
    history: history.map(h => ({ role: h.role, parts: [{ text: h.parts?.[0]?.text || h.content }] })),
    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
  });
  const result = await chat.sendMessage(latestMessage);
  return result.response.text();
}

async function generateMockQuestions(domain, field, company) {
  try {
    if (!model) throw new Error('Gemini not initialized');
    
    const prompt = `Generate exactly 5 multiple choice interview questions for ${domain} position in ${field}${company ? ` targeting ${company} company` : ''}. Return ONLY a JSON array: [{"question":"...","options":["opt1","opt2","opt3","opt4"],"correctAnswer":0}]`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const match = text.match(/\[.*\]/s);
    if (!match) throw new Error('Invalid format');
    const questions = JSON.parse(match[0]);
    return questions.map(q => ({ ...q, userAnswer: null, isCorrect: false }));
  } catch (error) {
    console.error('Gemini API Error for questions, using backup bank:', error);
    // Return backup questions if API fails
    return getBackupQuestions(domain, field, 5);
  }
}

async function analyzeResume(resumeText, domain, field) {
  if (!model) throw new Error('Gemini not initialized');
  const prompt = `Analyze this resume for a ${domain} role in ${field}. Return STRICT JSON: {"overallScore":0-100,"skills":0-100,"projects":0-100,"keywords":0-100,"formatting":0-100,"suggestions":["..."],"weakAreas":["..."],"recommendedCompanies":["..."]}. Resume: ${resumeText.substring(0, 3000)}`;
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const match = text.match(/\{.*\}/s);
  if (!match) throw new Error('Invalid format');
  return JSON.parse(match[0]);
}

module.exports = { 
  generateChatResponse, 
  generateMockQuestions, 
  analyzeResume,
  getBackupQuestions  // Export for testing
};
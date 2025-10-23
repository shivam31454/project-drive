@"
# Project Drive

A file storage system with user authentication built with Node.js, Express, and MongoDB.

## Features
- User registration and login
- Secure file upload and storage
- File download
- User-specific file access
- Modern UI with Tailwind CSS

## Setup

1. Clone the repository:
   \`\`\`bash
   git clone https://github.com/YOUR_USERNAME/project-drive.git
   cd project-drive
   \`\`\`

2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Create .env file:
   - Copy sample.env to .env
   - Update values for your environment

4. Start MongoDB server

5. Run the application:
   \`\`\`bash
   npm start
   \`\`\`

6. Open http://localhost:3000 in your browser

## Environment Variables
- MONGO_URI: MongoDB connection string
- JWT_SECRET: Secret key for JWT tokens

## Technologies Used
- Node.js
- Express
- MongoDB/Mongoose
- EJS Templates
- Tailwind CSS
- JWT Authentication
"@ > README.md

git add README.md
git commit -m "Update README with setup instructions"
git push
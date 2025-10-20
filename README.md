# 📚 Dyslexia.Review - Empowering Dyslexic Learners

A comprehensive platform providing tools, inspiration, books, and scholarships for the dyslexic community. Built with Next.js 15, Firebase, and dyslexia-friendly design principles.

## 🌟 Features

### 🛠️ **Assistive Tools**
- Text-to-speech applications
- Speech-to-text software  
- Writing assistants and grammar checkers
- Platform compatibility and pricing information

### 💡 **Inspiration**
- Quotes from famous dyslexic individuals
- Educational fun facts about dyslexia
- Success stories and motivation

### 📖 **Books & Resources**
- Recommended reading for dyslexic individuals
- Research and theory books
- Children's books about dyslexia
- Purchase links and reviews

### 🎓 **Scholarships**
- Scholarship opportunities for dyslexic students
- Eligibility requirements and application links
- STEM and general education funding

### 👤 **User Features**
- Google OAuth authentication
- Personal bookmarks and likes
- Comment system with moderation
- Dyslexia-friendly preferences (fonts, text-to-speech)

## 🚀 Quick Start

### Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Firebase Setup
```bash
# Deploy Firestore rules
npm run deploy:rules

# Deploy Cloud Functions
npm run deploy:functions

# Seed database with sample data
npm run seed:firestore

# Deploy everything
npm run deploy:all
```

## 🏗️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS v4
- **UI Components**: shadcn/ui, Radix UI
- **Backend**: Firebase (Firestore, Auth, Functions, Storage)
- **Authentication**: Google OAuth
- **Database**: Cloud Firestore with security rules
- **Functions**: TypeScript Cloud Functions for automation

## 🔧 Architecture

### Database Schema
- **`users`** - User profiles and preferences
- **`tools`** - Dyslexia assistance applications  
- **`quotes`** - Inspirational quotes from famous people
- **`funFacts`** - Educational facts about dyslexia
- **`books`** - Curated book recommendations
- **`scholarships`** - Educational funding opportunities
- **`comments`** - User-generated discussions
- **`underReview`** - Content moderation queue

### Cloud Functions
- **`createUserProfile`** - Auto-creates user profiles on signup
- **`deleteUserProfile`** - Cleans up data when users delete accounts
- **`updateLastLogin`** - Tracks user activity
- **`cleanupInactiveUsers`** - Monthly maintenance task

### Security
- Comprehensive Firestore security rules
- Role-based access control (admin/moderator/user)
- Content moderation system
- User data isolation

## 📱 Usage

### For Users
1. **Browse tools** without signing in
2. **Sign in with Google** to bookmark and comment
3. **Customize preferences** for dyslexia-friendly experience
4. **Submit content** for community review

### For Admins
1. **Moderate submissions** in the underReview collection
2. **Manage user roles** and permissions
3. **Monitor analytics** and user engagement

## 🔒 Security Features

✅ **Firestore Security Rules** - Server-side data protection
✅ **Google OAuth** - Secure authentication
✅ **Role-based access** - Admin/moderator controls
✅ **Content moderation** - User submissions reviewed before publishing
✅ **Data validation** - Input sanitization and validation
✅ **Automatic cleanup** - User data removal on account deletion

## 🎨 Accessibility & Dyslexia Support

- **OpenDyslexic font** option
- **Text-to-speech** integration ready
- **High contrast** mode support
- **Responsive design** for all devices
- **Keyboard navigation** friendly
- **Screen reader** compatible

## 📊 Analytics & Monitoring

- User engagement tracking
- Content popularity metrics
- Monthly inactive user cleanup
- Real-time usage statistics

## 🚢 Deployment

### Vercel (Frontend)
```bash
npm run build
# Deploy to Vercel
```

### Firebase (Backend)
```bash
# Deploy all Firebase services
npm run deploy:all
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For questions or support:
- Check the Firebase Console for logs and errors
- Review the security rules in `firestore.rules`
- Monitor Cloud Function execution in Firebase Console

---

**Built with ❤️ for the dyslexic community**
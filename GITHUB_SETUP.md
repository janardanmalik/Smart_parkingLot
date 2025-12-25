# GitHub Setup Instructions

Follow these steps to add your parking lot project to GitHub:

## Prerequisites
- Git installed on your system
- GitHub account

## Step-by-Step Instructions

### 1. Initialize Git Repository

Open your terminal/command prompt in the project directory and run:

```bash
cd E:\Desktop\parkingLot
git init
```

### 2. Add All Files

```bash
git add .
```

### 3. Make Initial Commit

```bash
git commit -m "Initial commit: Smart Parking Lot Backend System"
```

### 4. Create GitHub Repository

1. Go to [GitHub.com](https://github.com) and log in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name:** `smart-parking-lot` (or any name you prefer)
   - **Description:** "Backend system for smart parking lot management with Node.js, TypeScript, and MongoDB"
   - **Visibility:** Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

### 5. Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these (replace `YOUR_USERNAME` with your GitHub username):

```bash
git remote add origin https://github.com/YOUR_USERNAME/smart-parking-lot.git
git branch -M main
git push -u origin main
```

**Alternative (if you prefer SSH):**
```bash
git remote add origin git@github.com:YOUR_USERNAME/smart-parking-lot.git
git branch -M main
git push -u origin main
```

### 6. Verify

Go to your GitHub repository page and verify all files are uploaded successfully.

## Quick Commands Summary

```bash
# 1. Initialize
git init

# 2. Add files
git add .

# 3. Commit
git commit -m "Initial commit: Smart Parking Lot Backend System"

# 4. Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/smart-parking-lot.git

# 5. Rename branch to main
git branch -M main

# 6. Push to GitHub
git push -u origin main
```

## Future Updates

After making changes to your code, use these commands to update GitHub:

```bash
git add .
git commit -m "Description of your changes"
git push
```

## Troubleshooting

### If you get authentication errors:
- Use GitHub Personal Access Token instead of password
- Or set up SSH keys for authentication

### If branch name conflicts:
```bash
git branch -M main
```

### If remote already exists:
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/smart-parking-lot.git
```

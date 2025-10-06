import { getUncachableGitHubClient } from '../server/github';
import { execSync } from 'child_process';

async function pushToGitHub() {
  try {
    console.log('🔗 Connecting to GitHub...');
    const octokit = await getUncachableGitHubClient();
    
    const { data: user } = await octokit.users.getAuthenticated();
    console.log(`✅ Connected as ${user.login}`);
    
    const repoName = 'fountfit-wellness-app';
    console.log(`\n📦 Creating repository: ${repoName}...`);
    
    try {
      const { data: repo } = await octokit.repos.createForAuthenticatedUser({
        name: repoName,
        description: 'FountFit - AI-powered wellness assistant that generates personalized daily health plans',
        private: false,
        auto_init: false,
      });
      
      console.log(`✅ Repository created: ${repo.html_url}`);
      
      console.log('\n🔄 Configuring git remote...');
      try {
        execSync('git remote remove origin', { stdio: 'ignore' });
      } catch (e) {
      }
      
      execSync(`git remote add origin ${repo.clone_url.replace('https://', `https://${user.login}:TOKEN@`)}`);
      console.log('✅ Remote configured');
      
      console.log('\n📤 Pushing code to GitHub...');
      execSync('git add .');
      execSync('git commit -m "Initial commit: FountFit wellness app" || true');
      
      console.log('\n⚠️  Manual push required:');
      console.log(`\nTo push your code, run these commands in the Shell:`);
      console.log(`\n  git remote set-url origin https://github.com/${user.login}/${repoName}.git`);
      console.log(`  git push -u origin main\n`);
      console.log(`When prompted, use your GitHub personal access token as the password.`);
      console.log(`\nYour repository URL: ${repo.html_url}`);
      
    } catch (error: any) {
      if (error.status === 422) {
        console.log(`\n⚠️  Repository "${repoName}" already exists.`);
        console.log(`\nTo push to existing repository, run in the Shell:`);
        console.log(`\n  git remote set-url origin https://github.com/${user.login}/${repoName}.git`);
        console.log(`  git add .`);
        console.log(`  git commit -m "Update FountFit app"`);
        console.log(`  git push -u origin main\n`);
      } else {
        throw error;
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

pushToGitHub();

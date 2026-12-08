import { Link } from 'react-router-dom';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import { usePortfolio } from '../PortfolioContext';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Experience from '../sections/Experience';
import Skills from '../sections/Skills';
import Projects from '../sections/Projects';
import Languages from '../sections/Languages';
import Education from '../sections/Education';
import Writing from '../sections/Writing';
import Contact from '../sections/Contact';

export function PageState() {
  const { status, profile, retry } = usePortfolio();
  if (status === 'loading') {
    return (
      <div className="wrap state">
        <Skeleton height={56} width="60%" radius={12} />
        <Skeleton height={24} width="40%" radius={12} />
        <Skeleton height={120} radius={16} />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="wrap state state--msg">
        <h1>The site could not load its content</h1>
        <p>The server did not respond. Check that the backend is running, then try again.</p>
        <button type="button" className="pub-btn pub-btn--solid" onClick={retry}>Try again</button>
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="wrap state state--msg">
        <h1>This portfolio is being set up</h1>
        <p>Nothing is published yet. Please check back soon.</p>
        <Link to="/auth" className="pub-btn">Owner sign in</Link>
      </div>
    );
  }
  return null;
}

export default function HomePage() {
  const { status, profile, data } = usePortfolio();
  if (status !== 'ready' || !profile) return <PageState />;

  const has = (k) => (data[k] || []).length > 0;
  const skillGroups = (data.categories || [])
    .filter((c) => (data.skills || []).some((s) => s.skillCategoryId === c.skillCategoryId))
    .map((c) => c.categoryName);
  return (
    <>
      <Hero profile={profile} groups={skillGroups} />
      {has('about') && <About about={data.about} />}
      {has('experiences') && <Experience items={data.experiences} />}
      {has('skills') && <Skills skills={data.skills} categories={data.categories || []} />}
      {has('projects') && <Projects items={data.projects} />}
      {has('education') && <Education items={data.education} />}
      {has('languages') && <Languages items={data.languages} />}
      {has('blogs') && <Writing posts={data.blogs} />}
      <Contact profile={profile} contacts={data.contacts || []} />
    </>
  );
}

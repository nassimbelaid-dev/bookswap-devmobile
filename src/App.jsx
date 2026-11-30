import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Catalogue from './components/Catalogue.jsx';

export default function App() {
  return <>
    <Header />
    <main className="page-shell">
      <Hero />
      <Catalogue />
    </main>
  </>;
}

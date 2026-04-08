import MazFace from '@/components/face/MazFace'
import Nav from '@/components/layout/Nav'
import ScrollHint from '@/components/layout/ScrollHint'
import AboutSection from '@/components/about/AboutSection'
import styles from './page.module.css'

export default function Home() {
  return (
    <>
      <section className={styles.hero}>
        <Nav />
        <h1 className="visually-hidden">
          Portfolio site for Maz Hermon, front-end web developer.
        </h1>
        <div className={styles.faceWrapper}>
          <MazFace />
        </div>
        <ScrollHint />
      </section>
      <AboutSection />
    </>
  )
}

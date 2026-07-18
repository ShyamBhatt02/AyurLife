import Container from '../components/common/Container';
import { FaLeaf, FaFlask, FaHandsHelping } from 'react-icons/fa';

export default function About() {
  return (
    <div>
      <div className="bg-herb-800 py-16 text-center text-white">
        <Container>
          <h1 className="font-serif text-4xl font-bold">Our Story</h1>
          <p className="mx-auto mt-3 max-w-2xl text-herb-100">
            AyurLife was founded on a simple belief: that the ancient wisdom of Ayurveda still has a vital place in
            modern wellness routines.
          </p>
        </Container>
      </div>

      <Container className="py-14">
        <div className="mx-auto max-w-3xl space-y-6 text-herb-700">
          <p>
            AyurLife began with a small team of Ayurvedic practitioners, herbalists, and product formulators who
            shared a frustration: it was becoming harder and harder to find Ayurvedic products that were both
            authentic to classical texts and rigorously tested for modern safety standards. Many products on the
            market cut corners — either diluting formulations to cut costs, or skipping the testing that ensures
            purity and consistency batch after batch.
          </p>
          <p>
            We set out to build something different. Every AyurLife formulation starts with classical Ayurvedic
            texts and traditional ratios, is refined in consultation with practicing Vaidyas (Ayurvedic physicians),
            and is manufactured in GMP-certified facilities where every batch is tested for purity, potency, and
            microbial safety before it ever reaches a customer.
          </p>
          <p>
            Today, AyurLife offers a full range of Ayurvedic medicines, herbal supplements, and personal care
            products — from time-honored classical formulations like Triphala and Chyawanprash, to modern
            wellness essentials like Ashwagandha capsules and herbal skincare. Our goal remains the same as it was
            on day one: to make trustworthy, authentic Ayurveda accessible to anyone looking to bring a little more
            balance into their daily life.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { icon: FaLeaf, title: 'Authentic Formulations', desc: 'Rooted in classical Ayurvedic texts and traditional ratios, reviewed by practicing Vaidyas.' },
            { icon: FaFlask, title: 'Rigorous Testing', desc: 'Every batch is lab-tested for purity, potency, and microbial safety before release.' },
            { icon: FaHandsHelping, title: 'Ethical Sourcing', desc: 'We work directly with farming communities to source herbs sustainably and fairly.' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-herb-100 bg-white p-6 text-center">
              <item.icon className="mx-auto mb-3 text-3xl text-herb-600" />
              <p className="mb-2 font-semibold text-herb-900">{item.title}</p>
              <p className="text-sm text-herb-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}

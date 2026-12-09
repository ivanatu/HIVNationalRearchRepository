import Link from "next/link";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About the National HIV and AIDS Research Database",
  description: "Concept and implementation plan for Uganda's national HIV and AIDS research database.",
};

export default function AboutPage() {
  const objectives = [
    "Identify and consult research institutions through RASP SCE.",
    "Develop and sign memoranda of understanding with collaborating institutions.",
    "Carry out systems analysis, design and database module development.",
    "Procure software, plugins and configure the database for data entry.",
    "Hold stakeholder validation meetings.",
    "Orient Uganda AIDS Commission staff on database use.",
  ];

  const institutions = [
    "Uganda National Academy of Sciences",
    "Ministry of Health",
    "Ministry of Science, Technology and Innovation",
    "Uganda National Health Research Organization",
    "Makerere University School of Public Health",
    "Makerere University Social Research",
    "Uganda Virus Research Institute / Medical Research Council",
    "Uganda National Council for Science and Technology",
    "Makerere University, Kyambogo University, Busitema University, Islamic University in Uganda and Gulu University",
    "Joint Clinical Research Centre",
    "Infectious Diseases Institute",
    "Makerere University–Johns Hopkins University Research Collaboration",
    "Baylor Uganda",
  ];

  const thematicAreas = [
    ["HIV prevention", "Biomedical, behavioural and structural prevention research."],
    ["Care and treatment", "Clinical care, treatment and retention in care evidence."],
    ["Social support and protection", "Social, economic and community support for people affected by HIV."],
    ["Systems strengthening", "Health systems, governance, workforce and service delivery research."],
    ["Monitoring and evaluation", "Surveillance, indicators, programme performance and impact evidence."],
  ];

  return (
    <>
      <Header />
      <main>
        <section className="bg-primary-900 py-14 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary-200">Concept Paper • Developing</p>
            <h1 className="text-4xl font-bold">A National HIV and AIDS Research Database</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-primary-100">
              Establishing a comprehensive, centralized and searchable source of HIV and AIDS research information for Uganda.
            </p>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-12">
              <section>
                <h2 className="text-3xl font-bold text-gray-900">Introduction</h2>
                <div className="mt-5 space-y-4 leading-7 text-gray-600">
                  <p>Since the HIV and AIDS epidemic began in Uganda in the early 1980s, Ugandan researchers have produced ground-breaking research that has informed both local and global responses. This work has supported evidence generation, knowledge sharing, policy development and HIV programming.</p>
                  <p>In 2013–2014, UAC established a research repository with Laboremus. The externally hosted service became expensive to maintain and eventually dysfunctional. UAC now plans to develop the National HIV and AIDS Research Database through its DPRP and DPSI teams, host it at NITA-U, and maintain it with Commission staff.</p>
                  <p>UAC will work with the RASP Self-Coordinating Entity, research institutions, UNCST and institutional review boards to identify planned, ongoing and completed research. NADIC will generate targeted information products for practical use.</p>
                </div>
              </section>

              <section className="rounded-2xl border border-primary-100 bg-primary-50 p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-gray-900">Justification</h2>
                <div className="mt-4 space-y-4 leading-7 text-gray-600">
                  <p>UAC receives only a small fraction of final research reports; most remain in research institutions. In the absence of a centralized repository, obtaining complete reports is difficult and collaboration with UNCST, institutional review bureaus and research institutions is fragmented.</p>
                  <p>The database will provide standardized thematic categorization, investment and gap analysis, evidence-to-policy pathways and value for national and local HIV programming. Standard international nomenclature will support consistent classification and comparison.</p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900">Specific objectives</h2>
                <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                  {objectives.map((objective, index) => (
                    <li key={objective} className="flex gap-3 rounded-xl border border-gray-200 p-4 text-sm leading-6 text-gray-700">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">{index + 1}</span>
                      {objective}
                    </li>
                  ))}
                </ol>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900">Development and implementation</h2>
                <div className="mt-5 grid gap-5 lg:grid-cols-3">
                  {[
                    ["Development", "DPRP and DPSI will consult researchers and institutions, agree on information-sharing arrangements, and complete systems analysis and design. UAC will select a suitable Waterfall, Prototype or Agile approach and validate the system with stakeholders."],
                    ["Implementation", "The ICT team will integrate the database with the UAC data warehouse, establish links to institutional research databases, and develop access and subscription modules."],
                    ["Research collection", "NADIC will collect and catalogue research records from institutions, peer-reviewed publications, HINARI and the latest RASP inventory."],
                  ].map(([title, description]) => (
                    <div key={title} className="rounded-xl border border-gray-200 p-5">
                      <h3 className="font-bold text-primary-800">{title}</h3>
                      <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900">Sources of research information</h2>
                <p className="mt-4 text-sm leading-7 text-gray-600">
                  Academic and research institutions; scholarly publications and journals; news and magazines; professional and trade sources; books; conference proceedings; government documents; theses and dissertations.
                </p>
                <h3 className="mt-6 font-bold text-gray-900">Phase-one collaborating institutions</h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {institutions.map((institution) => <div key={institution} className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-700">{institution}</div>)}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900">Database structure and searchable areas</h2>
                <p className="mt-4 text-sm leading-7 text-gray-600">Each record can be identified using a unique identifier, with a library classification number, bibliographic metadata and downloadable or linked content.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {["Unique identifier (for example UGA-HIV-AIDS)","Library classification number","Main and running titles","Author and co-author names","Year and month of publication","Publisher and place of publication","Keywords and abstract","Full text and free full text","Video, audio and photographs"].map((item) => (
                    <div key={item} className="rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700">{item}</div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900">Thematic organization</h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {thematicAreas.map(([title, description]) => (
                    <div key={title} className="rounded-xl border border-gray-200 p-5">
                      <h3 className="font-bold text-primary-800 capitalize">{title}</h3>
                      <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl bg-primary-900 p-6 text-center text-white sm:p-8">
                <h2 className="text-2xl font-bold">Contact the Uganda AIDS Commission</h2>
                <p className="mx-auto mt-3 max-w-2xl text-primary-100">Questions about the National HIV and AIDS Research Database? Get in touch with our team.</p>
                <Link href="/contact" className="mt-6 inline-flex rounded-lg bg-white px-6 py-3 font-bold text-primary-800">Contact us</Link>
              </section>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

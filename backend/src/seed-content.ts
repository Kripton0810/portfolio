export const seedContent = {
  name: "Subhankar Dutta",
  roleLine: "Senior Software Engineer · Full-Stack · Backend Systems · Applied AI",
  headline: ["BUILDING SYSTEMS.", "ENGINEERING IDEAS.", "SHIPPING PRODUCTS."],
  supporting:
    "I'm Subhankar Dutta — an independent engineering brand focused on scalable backend systems, thoughtful digital products, and practical AI-powered experiences.",
  summary: [
    "This site is my personal engineering brand. I am a senior software engineer, and the work is presented under my own name: backend systems, full-stack products, and business-critical workflows. The practice sits between engineering depth and product judgement — understand the problem, design a maintainable system, and ship something people can rely on.",
    "Since 2022 I have worked as a senior engineer on enterprise and product software — owning modules, designing APIs and data models, integrating third-party services, and collaborating through delivery. Alongside that, I build independently and continue to develop practical capability in LLMs, retrieval, and AI agents.",
    "I care about systems that stay understandable as they grow: clear boundaries, reliable authentication, honest data models, and interfaces that make complex work easier.",
  ],
  locationNote: "Open to selected product collaborations and independent engineering conversations.",
  yearsNote: "Engineering practice from June 2022 onwards, shown here as part of this personal brand.",
  contact: {
    email: { value: "subhankar0810@gmail.com", placeholder: false },
    linkedin: { value: "https://www.linkedin.com/in/subhankar-d-b87943128/", placeholder: false },
    github: { value: "https://github.com/Kripton0810", placeholder: false },
    resumeUrl: { value: "/Subhankar-Dutta-Resume.pdf", placeholder: false },
    availability: "Open to conversations about products, systems, and collaborations.",
  },
  projects: [
    {
      "slug": "printcart",
      "index": "01",
      "name": "Color Craft",
      "category": "Printer commerce",
      "status": "production",
      "statusLabel": "Public product",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Printer catalogue",
        "Brochure comparison",
        "Quotation flow",
        "EMI enquiry"
      ],
      "summary": "A public printer catalogue for Color Craft Print Solution on printcart.in. Visitors start from the job, compare brochure models, and request a quotation or EMI check.",
      "businessProblem": {
        "value": "Color Craft Print Solution sells production printers for banners, garments, labels, and rigid boards. A buyer needs to match a machine to the work, compare brochure specifications, and start a quotation or EMI enquiry. Most production lines are quoted after the desk knows the substrate, the shift, and the site.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "The catalogue has to keep the job, the printing technology, and the brochure model distinct. A visitor should be able to shortlist machines and compare them before asking for a configuration, a price, and an EMI check. Nothing is paid on the public site.",
        "placeholder": false
      },
      "architecture": {
        "value": "The public site is organised around printers, applications, services, about, journal, and contact. Compare and quotation sit beside the catalogue. The homepage leads with brochure models, technology ranges, and enquiry paths. The live site describes an admin desk for buying notes and company details. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published homepage presents brochure models, five printing technologies, and application paths for packaging, textile, signage, commercial printing, labels, advertising, and industrial manufacturing. Visitors can compare up to four machines, open a quotation form, request a demonstration, or send an EMI enquiry through Chola. WhatsApp enquiry and a price request stay visible on the catalogue.",
        "placeholder": false
      },
      "decisions": {
        "value": "The catalogue leads with the work on the floor rather than a generic product grid. Brochure specifications come before a quotation. Compare is limited to a short list of machines. EMI is an enquiry, not checkout. Most production lines stay on quotation instead of a published checkout price.",
        "placeholder": false
      },
      "results": {
        "value": "The public catalogue is live on printcart.in. Sales, conversion, and installation figures are not published here.",
        "placeholder": false
      },
      "lessons": {
        "value": "A printer catalogue is easier to use when the visitor can start from the job, compare brochure specs, and only then ask for a quotation.",
        "placeholder": false
      },
      "liveUrl": {
        "label": "printcart.in",
        "href": "https://printcart.in",
        "placeholder": false
      },
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/color-craft.jpg",
        "alt": "Color Craft printer catalogue homepage",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "dailydrop",
      "index": "02",
      "name": "DailyDrop",
      "category": "Grocery and provisions",
      "status": "production",
      "statusLabel": "Client project",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Provisions storefront",
        "Offers",
        "Delivery location",
        "Transport"
      ],
      "summary": "A provisions storefront for fresh food and everyday essentials, with shop, offers, arrivals, and a separate transport path for HSR Trade Ventures.",
      "businessProblem": {
        "value": "DailyDrop is a provisions storefront for a considered selection of fresh food and everyday essentials. The shop also sits beside HSR Trade Ventures, which presents transport and FMCG alongside the store.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "The homepage has to introduce the shop, the delivery location, search, account, and bag, while also explaining the wider trade and transport side without turning the storefront into a generic marketplace.",
        "placeholder": false
      },
      "architecture": {
        "value": "Primary navigation covers shop, offers, arrivals, and transport. Delivery location, search, wishlist, account, and bag sit in the header. The opening screen offers shop the edit and view offers. A house panel introduces HSR Trade Ventures with separate paths into the shop and transport. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published storefront shows delivery to 71 Bagunnagar, Jamshedpur, a search field for the edit, and category and product entry points. The trade panel states that goods are moved across India and everyday essentials are traded through DailyDrop.",
        "placeholder": false
      },
      "decisions": {
        "value": "The shop is presented as a house edit rather than an undifferentiated catalogue. Transport is kept as its own path. Location stays visible in the header.",
        "placeholder": false
      },
      "results": {
        "value": "The storefront is shown here as client work. No public URL, order volume, or delivery-time result is published.",
        "placeholder": false
      },
      "lessons": {
        "value": "A local provisions shop is easier to use when location, search, and the bag stay visible while the edit is browsed.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/dailydrop.jpg",
        "alt": "DailyDrop storefront with a trade introduction panel",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "crestvillas",
      "index": "03",
      "name": "Crestvillas",
      "category": "Hospitality / villa stays",
      "status": "production",
      "statusLabel": "Public product",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Stay discovery",
        "Booking",
        "Affiliate portal",
        "Corporate booking"
      ],
      "summary": "A public stay platform for Ecosmart Homes. The homepage presents booking, a property tour, guest help, and separate partner and corporate paths.",
      "businessProblem": {
        "value": "Crestvillas needs a public stay platform where a guest can understand the property, book, or take a tour, and where partners, affiliates, and corporate bookings have their own entry.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "The homepage has to carry hospitality storytelling and practical booking actions without hiding explore, rooms, affiliate, and corporate paths.",
        "placeholder": false
      },
      "architecture": {
        "value": "Primary navigation covers home, explore, rooms, about, blogs, contact, affiliate portal, and corporate booking, with login, register, and become a partner. The hero pairs the stay message with book and tour actions, plus a guest help prompt. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published homepage presents Ecosmart Homes and the line Hotel for every moment rich in emotion, with book now and take a tour. Public pages on crestvillas.com also describe explore, rooms, and bookings.",
        "placeholder": false
      },
      "decisions": {
        "value": "Booking and tour are the first actions. Partner, affiliate, and corporate paths stay in the main navigation rather than only in the footer.",
        "placeholder": false
      },
      "results": {
        "value": "The public site is listed at crestvillas.com. Occupancy, booking, and room-rate figures are not published here.",
        "placeholder": false
      },
      "lessons": {
        "value": "A stay homepage should let a guest book or look around before asking them to create an account.",
        "placeholder": false
      },
      "liveUrl": {
        "label": "crestvillas.com",
        "href": "https://crestvillas.com",
        "placeholder": false
      },
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/crestvillas.jpg",
        "alt": "Crestvillas homepage with villa booking and tour actions",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "jamuna-xray",
      "index": "04",
      "name": "Jamuna XRay",
      "category": "Diagnostic operations",
      "status": "enterprise",
      "statusLabel": "Client system",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Registration",
        "Appointments",
        "WhatsApp inbox",
        "Referral tracking",
        "Finance"
      ],
      "summary": "An operations dashboard for Jamuna XRay-Sonari Jsr, covering registration, appointments, referrals, and daily activity. Internal records are not published here.",
      "businessProblem": {
        "value": "Jamuna XRay-Sonari Jsr needs one operations view for registration, appointments, billing activity, referrals, and the day's diagnostic work.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "Front-desk work spans patient registration, doctor referrals, tests, WhatsApp messages, and cash collection. The dashboard has to surface the day's position without publishing patient records on a portfolio.",
        "placeholder": false
      },
      "architecture": {
        "value": "The signed-in shell places dashboard, master, settings, registration, search registration, appointments, WhatsApp inbox, marketing, expense voucher, referral counts, finance, and account in one sidebar. The dashboard groups today's sales, cash, registrations, film use, revenue, and activity, with a patient registration table beneath. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published screenshot shows the Sonari centre dashboard and the registration list structure. Patient names, phone numbers, and live totals are not published here.",
        "placeholder": false
      },
      "decisions": {
        "value": "Daily totals sit above the charts. Registration search and referral tools stay one step from the dashboard. A public case study describes the workflow and withholds operational records.",
        "placeholder": false
      },
      "results": {
        "value": "The system is shown as a client operations dashboard. Sales, patient, cash, and film figures from the live desk are not published as outcomes.",
        "placeholder": false
      },
      "lessons": {
        "value": "An operations dashboard is useful when the day's counts and the next registration action are visible together.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/jamuna-xray.jpg",
        "alt": "Jamuna XRay dashboard for registration and daily activity",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "kmceo-trust",
      "index": "05",
      "name": "KMCEO Trust",
      "category": "Scholarship platform",
      "status": "production",
      "statusLabel": "Client project",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Scholarship storytelling",
        "Scholarship information",
        "Application entry"
      ],
      "summary": "A public homepage for Kudy Mahanty scholarships in Jamshedpur, with story, scholarship, and application paths on the first screen.",
      "businessProblem": {
        "value": "KMCEO Trust needs a public face for Kudy Mahanty scholarships in Jamshedpur, so a student can read the story and start an application.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "The site has to carry a scholarship purpose for Jamshedpur while keeping the application action obvious from the first screen.",
        "placeholder": false
      },
      "architecture": {
        "value": "The homepage leads with the Kudy Mahanty scholarship message. Navigation covers our story, scholarships, and explore, with apply for scholarship as the primary action. The header also carries the Jamshedpur location and the furthering-aspirations line. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published screenshot shows the scholarship homepage titled Empowering Dreams. Transforming Futures. and the application entry in the header.",
        "placeholder": false
      },
      "decisions": {
        "value": "The application action stays in the header. The opening screen states the scholarship purpose before secondary pages.",
        "placeholder": false
      },
      "results": {
        "value": "The scholarship homepage is shown here. Award amounts and applicant counts are not published. A live URL is not attached, because the currently public trust website does not match this homepage.",
        "placeholder": false
      },
      "lessons": {
        "value": "A scholarship site should make the application path visible from the first screen.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/kmceo-trust.jpg",
        "alt": "KMCEO Trust homepage for scholarship applications",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "om-prakash-store",
      "index": "06",
      "name": "Om Prakash Store",
      "category": "Retail operations",
      "status": "enterprise",
      "statusLabel": "Client system",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Inventory",
        "Billing",
        "Supplier purchases",
        "Wholesale sales",
        "POS"
      ],
      "summary": "A retail and wholesale operations dashboard for sales, stock, supplier purchases, expenses, and billing. Live store figures are not published as portfolio results.",
      "businessProblem": {
        "value": "Om Prakash Store needs one desk for retail and wholesale work: sales, stock, supplier purchases, invoices, expenses, and billing.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "Shop-floor billing and back-office stock have to stay connected across products, low stock, supplier invoices, and wholesale sales.",
        "placeholder": false
      },
      "architecture": {
        "value": "The dashboard is labelled as a retail and wholesale ERP for sales, stock, supplier purchases, and expenses. Navigation covers shop desk, POS hub, inventory, product catalog, stock purchase, supplier invoices, wholesale sales, and bill history. The overview groups sales, profit, purchases, customers, products, and low stock, with charts for monthly sales against purchases and category-wise sales. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published screenshot shows the operations overview, quick actions for a new bill, and the inventory and billing shortcuts. Live store figures in the screenshot are operational data and are not repeated as portfolio results.",
        "placeholder": false
      },
      "decisions": {
        "value": "New bill and inventory stay in the header. Low stock is treated as an operational alert. POS and shop desk sit beside catalogue and purchase history.",
        "placeholder": false
      },
      "results": {
        "value": "The system is shown as client operations software. Store sales totals, product counts, and low-stock counts are not published as outcomes.",
        "placeholder": false
      },
      "lessons": {
        "value": "A store dashboard should keep today's counter activity separate from catalogue and purchase history, while still showing both.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/om-prakash-store.jpg",
        "alt": "Om Prakash Store operations dashboard",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "admission-center",
      "index": "07",
      "name": "Admission Center",
      "category": "Education admissions",
      "status": "production",
      "statusLabel": "Client project",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Course discovery",
        "Study streams",
        "Partner entry"
      ],
      "summary": "An education admissions homepage for searching colleges and courses, then choosing a study stream before the next enquiry step.",
      "businessProblem": {
        "value": "Students need a simple way to search colleges and courses and choose a study stream before an admission enquiry.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "Discovery has to work for several streams, with search and partner entry available without crowding the first choice.",
        "placeholder": false
      },
      "architecture": {
        "value": "The homepage combines search for colleges, courses, and more, a partner entry, and study-stream cards. The visible streams are engineering, medical, and management. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published screenshot shows the Admission Center header, the search field, Be a Partner, and the study-stream selection.",
        "placeholder": false
      },
      "decisions": {
        "value": "The first decision is the study stream. Search stays available for people who already know the college or course.",
        "placeholder": false
      },
      "results": {
        "value": "The admissions homepage is shown here. Student counts and admission guarantees are not published. A live URL is not attached, because the currently reachable Admission Center site does not match this homepage.",
        "placeholder": false
      },
      "lessons": {
        "value": "Course discovery is clearer when the visitor chooses a stream before browsing a long college list.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/admission-center.jpg",
        "alt": "Admission Center homepage for study-stream discovery",
        "placeholder": false
      },
      "screenshots": []
    },
    {
      "slug": "kriptobytes-academy",
      "index": "08",
      "name": "Kriptobytes Academy",
      "category": "Academy operations",
      "status": "enterprise",
      "statusLabel": "Client system",
      "role": {
        "value": "Independent work",
        "placeholder": false
      },
      "stack": [
        "Class schedules",
        "Assignments",
        "Fees",
        "Student updates"
      ],
      "summary": "A student dashboard for today's classes, fees, and academy updates. Personal account details are withheld from the published screenshot.",
      "businessProblem": {
        "value": "Kriptobytes Academy needs a student home for today's classes, fees, and recent updates.",
        "placeholder": false
      },
      "technicalChallenge": {
        "value": "A student should see the day's schedule and unpaid fees without hunting through separate screens. Personal account details should stay off a public portfolio.",
        "placeholder": false
      },
      "architecture": {
        "value": "The student shell includes today, class times, groups, assignments, batches, fees, and updates. The home view combines today's classes, fees to pay, and latest updates. The implementation stack is not published here.",
        "placeholder": false
      },
      "implementation": {
        "value": "The published screenshot shows the student dashboard for a dated home view. The signed-in name is withheld. Class status, fee notices, payment receipts, and cancelled-class updates appear as the academy timeline.",
        "placeholder": false
      },
      "decisions": {
        "value": "Fees and class status appear on the home screen. Updates stay in a single timeline. Group and update badges stay in the sidebar.",
        "placeholder": false
      },
      "results": {
        "value": "The academy dashboard is shown as client work. Fee amounts, bill numbers, and student records are not published as results.",
        "placeholder": false
      },
      "lessons": {
        "value": "A student dashboard should answer three questions first: what is on today, what is due, and what changed.",
        "placeholder": false
      },
      "liveUrl": null,
      "githubUrl": null,
      "heroImage": {
        "src": "/images/projects/kriptobytes-academy.jpg",
        "alt": "Kriptobytes Academy student dashboard",
        "placeholder": false
      },
      "screenshots": []
    }
  ],
  experience: [
    {
      id: "senior",
      period: "June 2022 — Present",
      title: "Senior Software Engineer",
      summary:
        "Senior engineering work focused on module ownership, backend systems, enterprise applications, and delivery with cross-functional teams. This is a record of the work behind the brand, published without employer names.",
      points: [
        "Owned modules across backend services, APIs, and application workflows.",
        "Built and maintained enterprise systems, including LMS and LIMS-style operational software.",
        "Designed integrations with external services and kept failure cases visible.",
        "Worked through technical problems with attention to reliability, data integrity, and maintainability.",
        "Collaborated on planning, implementation, and delivery rather than isolated ticket work.",
      ],
    },
    {
      id: "independent",
      period: "Independent work",
      title: "Product development & freelance engineering",
      summary:
        "Independent product and freelance work is part of this personal brand. Client names and unpublished scopes stay off this site.",
      points: [
        "Translate ambiguous product needs into a first release that can be used and reviewed.",
        "Work across frontend, backend, and deployment concerns when a project requires it.",
        "Keep scope honest: ship the workflow that matters before expanding the surface area.",
      ],
    },
  ],
  education: [
    {
      id: "btech",
      degree: "B.Tech in Computer Science and Engineering",
      institution: "University of Engineering and Management, Kolkata",
      year: "2023",
      detail: "CGPA 8.8",
      highlights: ["Undergraduate computer science foundation", "CGPA 8.8"],
      logo: { src: "/images/placeholders/uem.svg", alt: "Placeholder mark for University of Engineering and Management", placeholder: true },
      certificate: { src: "/images/placeholders/certificate.svg", alt: "Placeholder certificate for the B.Tech degree", placeholder: true },
    },
    {
      id: "emba",
      degree: "Executive MBA in Technology Management",
      institution: "University of Engineering and Management",
      year: "2025",
      detail: "CGPA 7.2",
      highlights: ["Technology and management coursework", "CGPA 7.2"],
      logo: { src: "/images/placeholders/uem.svg", alt: "Placeholder mark for University of Engineering and Management", placeholder: true },
      certificate: { src: "/images/placeholders/certificate.svg", alt: "Placeholder certificate for the Executive MBA", placeholder: true },
    },
  ],
  achievements: [
    {
      id: "btech-cgpa",
      title: "B.Tech CGPA 8.8",
      category: "Academic",
      year: { value: "2023", placeholder: false },
      summary: { value: "B.Tech in Computer Science and Engineering, University of Engineering and Management, Kolkata.", placeholder: false },
      image: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
      document: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
    },
    {
      id: "emba-cgpa",
      title: "Executive MBA CGPA 7.2",
      category: "Academic",
      year: { value: "2025", placeholder: false },
      summary: { value: "Executive MBA in Technology Management, University of Engineering and Management.", placeholder: false },
      image: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
      document: { src: "/images/marks/academic.svg", alt: "Academic record mark", placeholder: false },
    },
    {
      id: "practice-2022",
      title: "Engineering practice from June 2022",
      category: "Milestone",
      year: { value: "2022", placeholder: false },
      summary: { value: "Senior engineering work covering module ownership, backend systems, enterprise applications, and delivery with cross-functional teams.", placeholder: false },
      image: { src: "/images/marks/milestone.svg", alt: "Engineering milestone mark", placeholder: false },
      document: { src: "/images/marks/milestone.svg", alt: "Engineering milestone mark", placeholder: false },
    },
    {
      id: "printcart-live",
      title: "Color Craft public catalogue",
      category: "Professional",
      year: { value: "Live", placeholder: false },
      summary: { value: "Public printer catalogue published at printcart.in.", placeholder: false },
      image: { src: "/images/projects/color-craft.jpg", alt: "Color Craft printer catalogue homepage", placeholder: false },
      document: { src: "/images/projects/color-craft.jpg", alt: "Color Craft printer catalogue homepage", placeholder: false },
    },
    {
      id: "crestvillas-live",
      title: "Crestvillas public stay platform",
      category: "Professional",
      year: { value: "Live", placeholder: false },
      summary: { value: "Public stay platform published at crestvillas.com.", placeholder: false },
      image: { src: "/images/projects/crestvillas.jpg", alt: "Crestvillas homepage with villa booking and tour actions", placeholder: false },
      document: { src: "/images/projects/crestvillas.jpg", alt: "Crestvillas homepage with villa booking and tour actions", placeholder: false },
    },
  ],
  articles: [],
  skills: [
    { id: "backend", title: "Backend", professional: ["PHP", "Laravel", "Java", "Spring Boot"], exploring: ["Python", "FastAPI"] },
    { id: "frontend", title: "Frontend", professional: ["React", "Vue", "JavaScript"], exploring: ["Next.js", "TypeScript", "Tailwind CSS"] },
    { id: "database", title: "Database", professional: ["MySQL", "PostgreSQL"], exploring: ["Redis", "MSSQL"] },
    { id: "infra", title: "Infrastructure", professional: ["AWS", "Docker"], exploring: ["Jenkins", "CI/CD", "Kubernetes", "Nginx"] },
    { id: "ai", title: "AI", professional: [], exploring: ["LLMs", "RAG", "Embeddings", "Vector Search", "AI Agents"] },
  ],
}

/** Eight projects read from the supplied Framer CMS, with Orange featured first. */
export type PortfolioProject = {
  id: string; slug: string; title: string; subtitle: string; kind: string;
  description: string; highlights: string[]; tags: string[]; href: string; cover: string;
  client: string; year: string; status: string; overview: string; results: string;
};

export const projects: PortfolioProject[] = [
  {
    "id": "01",
    "slug": "orange",
    "title": "Orange",
    "subtitle": "Native macOS file converter",
    "kind": "spark",
    "description": "A free menu-bar app used by 100+ people. Drag a file, press a trigger key, and release over a format on the radial wheel to convert it in place.",
    "highlights": [
      "On-device conversion for images, audio, video, PDFs, documents, and archives, with optional ffmpeg and LibreOffice helpers.",
      "Global drag monitoring, configurable hotkeys, shake detection, keyboard navigation, and haptic feedback.",
      "Shipped v1.0.0 and v1.0.1 with Sparkle updates, XCTest conversion tests, macOS CI, and a Next.js landing site."
    ],
    "tags": [
      "Swift",
      "SwiftUI",
      "AppKit",
      "AVFoundation",
      "ImageIO",
      "PDFKit",
      "Sparkle",
      "GitHub Actions"
    ],
    "href": "https://orangeformac.site",
    "cover": "/images/projects/orange-hero.png",
    "client": "Personal Project",
    "year": "",
    "status": "",
    "overview": "Orange keeps file conversion close to the file itself: drag, trigger the format wheel, and release to convert beside the original. Native macOS frameworks handle the conversion engine; optional tools extend format support. Files stay on the device.",
    "results": "Launched for Apple silicon and Intel Macs and now used by 100+ people. Released DMG builds with signed Sparkle updates and automated end-to-end conversion checks."
  },
  {
    "id": "02",
    "slug": "resumefolio",
    "title": "Folio",
    "subtitle": "AI-powered resume to portfolio",
    "kind": "code",
    "description": "Folio is an AI-powered platform that transforms traditional PDF resumes into stunning, fully responsive portfolio websites in minutes.",
    "highlights": [],
    "tags": [
      "React",
      "Tanstack",
      "Tailwind",
      "Typescript",
      "Gsap",
      "Framer Motion",
      "Supabase",
      "Gemini API",
      "Vercel"
    ],
    "href": "https://folio.aniruddhagharat.me",
    "cover": "/images/projects/resumefolio.jpeg",
    "client": "Personal Project",
    "year": "2026",
    "status": "Completed",
    "overview": "Folio is an AI-powered platform that transforms traditional PDF resumes into stunning, fully responsive portfolio websites in minutes. Simply upload your resume, let AI extract and organize your information, customize the generated portfolio with an intuitive editor, and publish it with a shareable URL. Built for students, developers, designers, and professionals, Resumefolio helps you stand out with a personalized online presence—without writing a single line of code.",
    "results": "Resumefolio transforms a traditional resume into a complete personal brand in just a few minutes. Instead of sharing a static PDF, users can publish a professional portfolio website that showcases their experience, projects, and skills through a modern, responsive design."
  },
  {
    "id": "03",
    "slug": "sendmybill",
    "title": "SendMyBill",
    "subtitle": "Invoicing for freelancers & small businesses",
    "kind": "cloud",
    "description": "SendMyBill is a SaaS platform built to simplify invoicing and billing for freelancers and small businesses.",
    "highlights": [],
    "tags": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn",
      "PostgreSQL",
      "Supabase"
    ],
    "href": "https://sendmybill.vercel.app/",
    "cover": "/images/projects/sendmybill.png",
    "client": "Personal Project",
    "year": "2026",
    "status": "",
    "overview": "SendMyBill is a SaaS platform built to simplify invoicing and billing for freelancers and small businesses. The product enables users to generate professional invoices, track payments, and manage client data through a clean and intuitive interface.\n\nI was responsible for end-to-end product development, including both UI/UX design and full-stack implementation. I designed the entire user experience with a strong focus on clarity, usability, and minimal friction, ensuring that even non-technical users could navigate the platform effortlessly.\n\nOn the development side, I translated designs into a fully functional, responsive web application optimized for both desktop and mobile. I also worked on structuring scalable components, handling client and invoice data flows, and ensuring smooth performance across the product.\n\nThe result is a streamlined billing solution that balances aesthetic simplicity with practical functionality, helping users manage their finances more efficiently.",
    "results": "The redesigned experience for SendMyBill led to a significant improvement in overall usability and user engagement. Users were able to create and send invoices faster, with a noticeable reduction in the steps required to complete key actions. The simplified interface and clearer information hierarchy improved navigation, resulting in fewer drop-offs during the invoicing flow. Additionally, the responsive design ensured a seamless experience across devices, allowing users to manage billing on the go without friction. Feedback from early users highlighted the platform’s ease of use and clean design as key strengths, contributing to increased user satisfaction and retention."
  },
  {
    "id": "04",
    "slug": "gogym",
    "title": "GoGym",
    "subtitle": "Gym management CRM",
    "kind": "spark",
    "description": "GoGym is a CRM dashboard designed specifically for gym owners to manage memberships, track expenses, and handle day-to-day operations efficiently.",
    "highlights": [],
    "tags": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "MongoDB",
      "AWS Lambda",
      "S3"
    ],
    "href": "https://go-gym.vercel.app/",
    "cover": "/images/projects/gogym.png",
    "client": "TZF",
    "year": "2025",
    "status": "",
    "overview": "GoGym is a CRM dashboard designed specifically for gym owners to manage memberships, track expenses, and handle day-to-day operations efficiently. The goal was to build a simple yet powerful system that replaces manual tracking with a structured, digital solution.  I worked on both the design and development of the platform, focusing on creating a clean, data-driven interface that makes it easy to monitor key metrics at a glance. The dashboard includes features like membership management with expiry tracking, expense visualization through charts, and trainer salary management. On the development side, I ensured a scalable architecture with a responsive design, allowing seamless usage across devices.",
    "results": "GoGym streamlined gym management by centralizing all essential operations into a single dashboard, reducing manual effort and errors. The intuitive interface improved usability, enabling gym owners to quickly access and manage member data, track renewals, and monitor expenses.  The data visualization features provided better insights into business performance, helping owners make informed decisions. Overall, GoGym improved operational efficiency and demonstrated the ability to design and build a practical, scalable SaaS product tailored to a specific industry."
  },
  {
    "id": "05",
    "slug": "lynk",
    "title": "Lynk",
    "subtitle": "A personalized home for your links",
    "kind": "code",
    "description": "Lynk is a link-in-bio platform designed to help creators, freelancers, and professionals showcase all their important links in one personalized space.",
    "highlights": [],
    "tags": [
      "Next.js",
      "Javascript",
      "Prisma",
      "MongoDB",
      "Tailwind CSS",
      "Cloudinary"
    ],
    "href": "https://lynk.aniruddhagharat.me",
    "cover": "/images/projects/lynk.png",
    "client": "Personal Project",
    "year": "2026",
    "status": "",
    "overview": "Lynk is a link-in-bio platform designed to help creators, freelancers, and professionals showcase all their important links in one personalized space. The goal was to build a clean, flexible, and easy-to-use product that allows users to quickly create and share their digital presence through a single link.  I worked on both the design and development of Lynk, focusing on creating a minimal yet highly customizable interface. The product was designed with a strong emphasis on usability, allowing users to add, organize, and manage their links effortlessly. On the development side, I ensured smooth performance, fast load times, and a responsive experience across devices, making it accessible anytime, anywhere.",
    "results": "Lynk provided users with a simple and effective way to centralize their online presence, reducing the need to share multiple links across platforms. The intuitive interface minimized friction during setup, enabling users to create and publish their pages quickly.  The clean design and optimized performance contributed to a seamless user experience, improving engagement and usability. Overall, Lynk demonstrated a strong product foundation, showcasing the ability to design and build scalable, user-centric SaaS solutions similar to platforms like Linktree."
  },
  {
    "id": "06",
    "slug": "qkd-xplore",
    "title": "QKD Xplore",
    "subtitle": "Interactive quantum communication lab",
    "kind": "cloud",
    "description": "QKD Xplore is an educational web application built during the Quantum Valley National Hackathon, where our team advanced to the finals.",
    "highlights": [],
    "tags": [
      "Nextjs",
      "Typescript",
      "Firebase"
    ],
    "href": "https://qkd-xplore.onrender.com/",
    "cover": "/images/projects/qkd-xplore.png",
    "client": "Hackathon",
    "year": "2026",
    "status": "",
    "overview": "QKD Xplore is an educational web application built during the Quantum Valley National Hackathon, where our team advanced to the finals. The goal of the project was to simplify and visualize complex concepts in quantum communication, specifically Quantum Key Distribution (QKD), through an interactive and engaging learning experience.  We designed QKD Xplore as a virtual lab that combines 3D animations with real-time simulations of QKD protocols. This allows users to not only understand the theory but also see how secure quantum communication works in practice. My role involved working on both the product design and development, focusing on creating intuitive user flows, interactive visualizations, and a seamless interface that makes complex topics more accessible.",
    "results": "QKD Xplore successfully translated abstract quantum concepts into an interactive learning experience, making it easier for students and enthusiasts to grasp QKD protocols. The combination of 3D visuals and simulations significantly improved user engagement and understanding compared to traditional learning methods.  The project’s innovation and execution helped us secure a finalist position at the hackathon, validating both the technical depth and user-centric approach of the solution. It also demonstrated the ability to rapidly design and build a complex, high-impact product within a limited timeframe."
  },
  {
    "id": "07",
    "slug": "snapui",
    "title": "SnapUI",
    "subtitle": "Reusable UI component library",
    "kind": "spark",
    "description": "SnapUI is a UI component library designed to help developers and designers build modern interfaces faster with reusable, clean, and customizable components.",
    "highlights": [],
    "tags": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "MongoDB"
    ],
    "href": "https://snap-ui-ebon.vercel.app",
    "cover": "/images/projects/snapui.png",
    "client": "Personal Project",
    "year": "2025",
    "status": "",
    "overview": "SnapUI is a UI component library designed to help developers and designers build modern interfaces faster with reusable, clean, and customizable components. The goal was to create a system that reduces development time while maintaining design consistency and scalability across projects.  I worked on structuring, designing, and developing the component library, focusing on usability, flexibility, and developer experience. Each component was built with a clean design system in mind, ensuring consistency in spacing, typography, and interactions. On the development side, I prioritized reusability, performance, and easy integration, making it efficient for real-world applications.",
    "results": "SnapUI streamlined the development workflow by providing ready-to-use, well-structured components, significantly reducing the time required to build interfaces from scratch. The consistent design system improved overall UI quality across projects and minimized design inconsistencies. Its flexible architecture allowed developers to easily customize components based on project needs, enhancing scalability. Overall, SnapUI served as a strong foundation for building fast, consistent, and production-ready user interfaces."
  },
  {
    "id": "08",
    "slug": "vorde",
    "title": "Vorde",
    "subtitle": "Home appliances eCommerce",
    "kind": "code",
    "description": "Vorde is a water heater and home appliances company based in India.",
    "highlights": [],
    "tags": [
      "Wordpress",
      "Elementor",
      "Figma",
      "Linux Hosting"
    ],
    "href": "https://vorde.in/",
    "cover": "/images/projects/vorde.png",
    "client": "Vorde.in",
    "year": "2025",
    "status": "",
    "overview": "Vorde is a water heater and home appliances company based in India. The objective of this project was to develop and maintain their eCommerce website in alignment with their brand guidelines, while ensuring a smooth and reliable shopping experience for users.  My role focused on frontend development and ongoing maintenance of the platform. I translated their brand identity into a clean, structured, and user-friendly interface, ensuring consistency across all pages. I also worked on optimizing performance, improving responsiveness, and maintaining the overall stability of the website to support day-to-day operations.",
    "results": "The improved website delivered a more cohesive and professional online presence, aligning closely with Vorde’s brand image. Enhancements in performance and responsiveness led to a smoother browsing and purchasing experience across devices.  Ongoing maintenance ensured the platform remained stable, up-to-date, and efficient, reducing technical issues and improving reliability. Overall, the work contributed to a better user experience and supported Vorde’s eCommerce growth by making their products more accessible and easier to purchase online."
  },
  {
    "id": "09",
    "slug": "auspex-enterprises",
    "title": "Auspex Enterprises",
    "subtitle": "Digital agency website",
    "kind": "cloud",
    "description": "Auspex Enterprises is a digital marketing agency focused on helping brands scale through strategic campaigns and a strong online presence.",
    "highlights": [],
    "tags": [
      "Javascript",
      "HTML",
      "Tailwind",
      "GSAP",
      "Framer Motion"
    ],
    "href": "https://www.auspexdigital.com/",
    "cover": "/images/projects/auspex-enterprises.png",
    "client": "Auspex Enterprises",
    "year": "2026",
    "status": "",
    "overview": "Auspex Enterprises is a digital marketing agency focused on helping brands scale through strategic campaigns and a strong online presence. The objective of this project was to design and develop a website that accurately represents their brand identity while clearly communicating their services and expertise.  I was responsible for both the design and development of the website, ensuring consistency with their visual language and brand positioning. The interface was crafted to be modern, clean, and conversion-focused, with a strong emphasis on clarity, hierarchy, and user flow. On the development side, I built a responsive and high-performance website to ensure a seamless experience across all devices.",
    "results": "The new website significantly improved the agency’s digital presence, providing a more professional and cohesive brand image. The clear structure and improved user flow made it easier for visitors to understand services and navigate the site, leading to better engagement.  The performance-optimized and responsive build ensured smooth access across devices, reducing friction for users. Overall, the website helped position Auspex Enterprises as a credible and modern digital marketing agency, supporting their efforts in attracting and converting potential clients."
  }
];

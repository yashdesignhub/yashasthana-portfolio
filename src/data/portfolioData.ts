import myToolsIcon from '../assets/my-tools-icon.png';
import toolFigma from '../assets/tool-figma.png';
import toolFramer from '../assets/tool-framer.png';
import toolJittr from '../assets/tool-jittr.png';
import toolProtopie from '../assets/tool-protopie.png';
import toolClaude from '../assets/tool-claude.png';
import toolChatgpt from '../assets/tool-chatgpt.png';
import toolLovable from '../assets/tool-lovable.svg';
import toolAntigravity from '../assets/tool-antigravity.svg';
import type { DesktopAppConfig } from '../types/desktop';

export const DESKTOP_APPS: DesktopAppConfig[] = [
  {
    id: 'my-work',
    desktopLabel: ['My Work'],
    taskbarLabel: '📁 My Work',
    windowTitle: 'My Work – Yash Asthana',
    iconEmoji: '📁',
    width: 380,
    bodyHeight: 414,
    defaultPosition: { x: 120, y: 40 },
    menuItems: ['File', 'Edit', 'View', 'Help'],
    statusText: '4 project(s) | Ready',
  },
  {
    id: 'my-tools',
    desktopLabel: ['My Tools'],
    taskbarLabel: '📁 My Tools',
    windowTitle: 'My Tools – Yash Asthana',
    iconImage: myToolsIcon,
    width: 420,
    defaultPosition: { x: 120, y: 150 },
    menuItems: ['File', 'Edit', 'View', 'Help'],
    statusText: '8 AI-Driven Skills',
  },
  {
    id: 'about-me',
    desktopLabel: ['About Me'],
    taskbarLabel: '👤 About Me',
    windowTitle: 'About Yash',
    iconEmoji: '👤',
    width: 340,
    bodyHeight: 392,
    defaultPosition: { x: 160, y: 40 },
    menuItems: ['File', 'Edit', 'View', 'Help'],
    statusText: 'Yash.Asthana — Product Designer',
  },
  {
    id: 'resume',
    desktopLabel: ['Resume'],
    taskbarLabel: '📄 Resume',
    windowTitle: 'Resume – Yash Asthana',
    iconEmoji: '📄',
    width: 680,
    bodyHeight: 500,
    defaultPosition: { x: 140, y: 30 },
    menuItems: ['File', 'Edit', 'View', 'Help'],
    statusText: 'Yash Asthana — Resume.pdf | 1 Page',
  },
  {
    id: 'contact',
    desktopLabel: ['Contact'],
    taskbarLabel: '📧 Contact',
    windowTitle: 'Contact Yash',
    iconEmoji: '📧',
    width: 300,
    defaultPosition: { x: 200, y: 120 },
    statusText: '4 contact method(s)',
  },
  {
    id: 'recycle-bin',
    desktopLabel: ['Recycle Bin'],
    taskbarLabel: '🗑️ Recycle Bin',
    windowTitle: 'Recycle Bin',
    iconEmoji: '🗑️',
    width: 299,
    defaultPosition: { x: 160, y: 80 },
    menuItems: ['File', 'Empty Recycle Bin'],
    statusText: '0 object(s)',
  },
  {
    id: 'internet-explorer',
    desktopLabel: ['Internet', 'Explorer'],
    taskbarLabel: '🌐 Internet',
    windowTitle: 'Yash Asthana | LinkedIn – Microsoft Internet Explorer',
    iconEmoji: '🌐',
    width: 480,
    bodyHeight: 460,
    defaultPosition: { x: 180, y: 44 },
    menuItems: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
    statusText: 'Done | 🔒 https://www.linkedin.com/in/yashasthanaa/',
  },
  {
    id: 'read-me',
    desktopLabel: ['DONT READ'],
    taskbarLabel: '📄 DONT READ.txt',
    windowTitle: 'DONT READ.txt – Notepad',
    iconEmoji: '📄',
    width: 500,
    bodyHeight: 420,
    defaultPosition: { x: 210, y: 54 },
    menuItems: ['File', 'Edit', 'Format', 'View', 'Help'],
    statusText: 'Ln 1, Col 1  |  DONT READ.txt',
  },
];

export interface WorkProject {
  title: string;
  description: string;
  url: string;
}

export const WORK_PROJECTS: WorkProject[] = [
  {
    title: '🍟 Swiggy Group Mode UX',
    description:
      'I designed Swiggy Group Mode - a product thinking-led UX concept that simplifies shared decision-making, reduces friction, and helps users move from chaos to checkout faster.',
    url: 'https://www.behance.net/gallery/246268171/Swiggy-Group-Mode-UX',
  },
  {
    title: '🍕 Zomato UX Intervention',
    description:
      'Redesigning the food ordering experience to reduce decision fatigue. A deep dive into choice architecture, cognitive load, and micro-interaction design.',
    url: 'https://www.behance.net/gallery/245496091/Zomato-Case-Study',
  },
  {
    title: '🌙 Twilight Transition – Instagram Sleep UX',
    description:
      'UX intervention to reduce revenge bedtime procrastination. Designing gentle friction and awareness patterns within social media environments.',
    url: 'https://www.behance.net/gallery/245341791/Twilight-Transition',
  },
  {
    title: '💳 FinFlow - Fintech Landing Page UX',
    description:
      'Designed FinFlow, focusing on creating a clean, modern interface that clearly communicates the product and builds trust with users.',
    url: 'https://www.behance.net/gallery/245835811/Fintech-Landing-Page-Case-Study',
  },
];

export interface ToolItem {
  name: string;
  image: string;
  cropped?: boolean;
}

export const TOOL_ITEMS: ToolItem[] = [
  { name: 'Figma', image: toolFigma },
  { name: 'Framer', image: toolFramer, cropped: true },
  { name: 'Jittr', image: toolJittr },
  { name: 'Protopie', image: toolProtopie },
  { name: 'Claude AI', image: toolClaude },
  { name: 'ChatGpt', image: toolChatgpt },
  { name: 'Lovable', image: toolLovable },
  { name: 'Antigravity', image: toolAntigravity },
];

export const ABOUT_SKILLS_ROWS: string[][] = [
  ['UX Research', 'Interaction Design', 'Figma'],
  ['Prototyping', 'Brand Identity', 'Usability Testing'],
  ['Wireframing', 'Design Systems', 'UI', 'UX'],
];

export const ABOUT_EDUCATION = [
  {
    degree: 'B.E Civil Engineering',
    school: 'Ramaiah Institute of Technology (2019 - 2023)',
  },
  {
    degree: 'Product Design Fellowship',
    school: 'NextLeap (Oct 2025 - Mar 2026)',
  },
];

export const ABOUT_CERTIFICATES = [
  {
    label: 'Product Design Fellowship',
    url: 'https://nextleap.app/certificates/verify/nlcert90xknn0a49z9mtpy',
  },
  {
    label: 'AI - Driven Product Design',
    url: 'https://www.linkedin.com/learning/certificates/7d25e4aaeb4ba116567e6399d14f90cc4d948c7b6b8e3b969cb2112702d1b4f5?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3BO3CZRI8%2BTGSww2F7z9KxYw%3D%3D',
  },
  {
    label: 'Google UX Design',
    url: 'https://www.coursera.org/account/accomplishments/professional-cert/HTGJ9Q3N3GHG?utm_source=link&utm_medium=certificate&utm_content=cert_image&utm_campaign=sharing_cta&utm_product=prof',
  },
];

export const RESUME_PDF_URL =
  'https://drive.google.com/file/d/1hvxH_IyrQwZB2Ttm57rqj7j4gALUhO8t/view?usp=sharing';

export interface ResumeExperienceItem {
  role: string;
  period: string;
  bullets: string[];
}

export interface ResumeCaseStudyItem {
  title: string;
  url: string;
  bullets: string[];
}

export const RESUME_DATA = {
  name: 'Yash Asthana',
  role: 'Product Designer | UI UX Designer',
  summary:
    'Product Designer with 4 years of experience designing web and mobile products from research to high-fidelity prototypes. Skilled at translating user insights into intuitive interfaces that improve usability, engagement, and product outcomes.',
  skills: {
    design: [
      'Product Design',
      'UX Research',
      'Interaction Design',
      'Wireframing',
      'Prototyping',
      'Design Systems',
    ],
    tools: ['Figma', 'Framer', 'Figjam', 'Photoshop', 'Illustrator'],
  },
  education: [
    {
      degree: 'B.E. Civil Engineering',
      school: 'Ramaiah Institute of Technology',
      period: '2019 – 2023',
    },
    {
      degree: 'Product Designer Fellowship',
      school: 'Nextleap',
      period: '2025 – 2026',
    },
  ],
  certificates: [
    {
      label: 'Product Designer Fellowship',
      url: 'https://nextleap.app/certificates/verify/nlcert90xknn0a49z9mtpy',
    },
    {
      label: 'AI-Driven Product Designer',
      url: 'https://www.linkedin.com/learning/certificates/7d25e4aaeb4ba116567e6399d14f90cc4d948c7b6b8e3b969cb2112702d1b4f5?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_certifications_details%3BO3CZRI8%2BTGSww2F7z9KxYw%3D%3D',
    },
    {
      label: 'Google UX Design',
      url: 'https://www.coursera.org/account/accomplishments/professional-cert/HTGJ9Q3N3GHG?utm_source=link&utm_medium=certificate&utm_content=cert_image&utm_campaign=sharing_cta&utm_product=prof',
    },
  ],
  contact: [
    {
      icon: '✉️',
      label: 'Email',
      href: 'mailto:yashasthana10@gmail.com',
    },
    {
      icon: '📞',
      label: '+919026546917',
      href: 'tel:+919026546917',
    },
    {
      icon: '💼',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/yashasthanaa/',
    },
    {
      icon: '🎨',
      label: 'Portfolio',
      href: 'https://www.behance.net/yashasthana',
    },
  ],
  experience: [
    {
      role: 'Product Designer | Helpee Elder Care',
      period: 'July 2026 – Present',
      bullets: [
        'Designed end-to-end product experiences across caregiver and customer-facing apps.',
        'Uncovered user needs and design opportunities through stakeholder research and UX audits.',
        'Simplified complex workflows across caregiver onboarding, availability, payments, and service management.',
        'Translated business requirements into intuitive user flows, information architecture, and high-fidelity UI.',
        'Leveraged website analytics and implementation reviews to identify usability gaps and inform design improvements.',
      ],
    },
    {
      role: 'Freelance Product Designer',
      period: 'May 2025 – July 2026',
      bullets: [
        'Designed end-to-end product experiences for web and mobile platforms using Figma.',
        'Conducted UX research and usability testing to refine flows.',
        'Built reusable UI components and scalable design systems.',
      ],
    },
    {
      role: 'UI/UX Design Intern | Wyreflow Technologies',
      period: 'Nov 2024 – Feb 2025',
      bullets: [
        'Conducted user research to identify usability issues and improve product workflows.',
        'Improved usability by 15% and engagement by 20%.',
        'Designed prototypes and collaborated with developers in agile product cycles.',
      ],
    },
    {
      role: 'Graphics & UI/UX Designer | Huemn',
      period: 'Mar 2024 – Sept 2024',
      bullets: [
        'Designed UI layouts and interface components for digital platforms.',
        'Created visual assets supporting product and marketing.',
      ],
    },
    {
      role: 'Freelance UI UX Designer',
      period: 'Mar 2021 – Dec 2022',
      bullets: [
        'Designed web and mobile interfaces end-to-end using Figma, from research and wireframes to final UI, tailored to user and business needs.',
      ],
    },
  ] as ResumeExperienceItem[],
  caseStudies: [
    {
      title: 'Twilight Transition | Instagram Sleep UX',
      url: 'https://www.behance.net/gallery/245341791/Twilight-Transition',
      bullets: [
        'Designed a UX intervention to reduce late-night doomscrolling.',
        'Introduced sensory UI cues and friction-based interaction pauses.',
        'Built an interactive prototype demonstrating improved bedtime disengagement.',
      ],
    },
    {
      title: 'Menu to Meal | Zomato UX Redesign',
      url: 'https://www.behance.net/gallery/245496091/Zomato-Case-Study',
      bullets: [
        'Created a UX solution to minimize user decision fatigue.',
        'Redesigned key flows (homepage, search, cart) to improve clarity and navigation.',
        'Developed an interactive prototype showcasing a smoother ordering flow.',
      ],
    },
  ] as ResumeCaseStudyItem[],
};

export const CONTACT_METHODS = [
  {
    icon: '📧',
    label: 'Email',
    display: 'yashasthana10@gmail.com',
    href: 'mailto:yashasthana10@gmail.com',
  },
  {
    icon: '💼',
    label: 'LinkedIn',
    display: 'linkedin.com/in/yashasthanaa',
    href: 'https://www.linkedin.com/in/yashasthanaa/',
  },
  {
    icon: '🎨',
    label: 'Behance',
    display: 'behance.net/yashasthana',
    href: 'https://www.behance.net/yashasthana',
  },
];

export const BEHANCE_URL = 'https://www.behance.net/yashasthana';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/yashasthanaa/';

export const LINKEDIN_PREVIEW = {
  name: 'Yash Asthana',
  headline: 'Product Designer | UI UX Designer',
  location: 'Lucknow, India · 4+ Years Experience',
  currentOrg: 'Helpee Elder Care',
  education: 'Ramaiah Institute of Technology · Nextleap',
  about:
    'Product Designer with 4 years of experience designing web and mobile products from research to high-fidelity prototypes. Skilled at translating user insights into intuitive interfaces that improve usability, engagement, and product outcomes.',
  highlights: [
    {
      role: 'Product Designer',
      company: 'Helpee Elder Care',
      period: 'July 2026 – Present',
    },
    {
      role: 'Freelance Product Designer',
      company: 'Web & Mobile Products',
      period: 'May 2025 – July 2026',
    },
    {
      role: 'UI/UX Design Intern',
      company: 'Wyreflow Technologies',
      period: 'Nov 2024 – Feb 2025',
    },
  ],
  skills: [
    'Product Design',
    'UX Research',
    'Interaction Design',
    'Figma',
    'Prototyping',
    'Design Systems',
  ],
};

export const READ_ME_PARAGRAPHS: string[] = [
  'oh, hello.',
  "Well, look at you. Exploring folders on a stranger's computer.",
  "I'm Yash. A product designer who enjoys making digital experiences feel a little more human, a little less complicated, and occasionally, a little more fun than they need to be.",
  "I'm fascinated by how people interact with things, why certain experiences just feel right, and how a tiny detail can make someone remember an entire product.",
  "Outside of work, I have a soft spot for good music, beautiful typography, the internet's more interesting corners, nostalgic technology and anything with a little character.",
  'I enjoy discovering things, collecting references, asking too many questions (usually the right ones), and finding inspiration in places that probably have nothing to do with design.',
  "I also think the internet was a much more interesting place when websites had personality. Maybe that's why this entire portfolio looks like it belongs on a computer from 2001.",
  'Anyway, I could tell you more, but that would defeat the purpose of having a secret note in the first place.',
  "Thanks for stopping by. It's nice to know someone still opens folders instead of just staring at them.",
  '— Yash',
  "P.S. You didn't find this by accident. You're just naturally curious. I like that.",
];

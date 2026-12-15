/** Dados fixos do site (contato, navegação). Conteúdo editável fica em src/content/. */
export const SITE = {
  name: 'Gabriel Rocha',
  fullName: 'Gabriel Gonçalves da Rocha',
  role: 'Data & AI Engineer',
  description:
    'Data & AI Engineer em Curitiba. Crio pipelines, integrações e soluções com IA que ajudam empresas a tirar mais valor dos próprios dados.',
  github: 'https://github.com/GabrielR0cha',
  githubUser: 'GabrielR0cha',
  email: 'gabrielgrocha2023@gmail.com',
  linkedin: 'https://www.linkedin.com/in/gabriel-goncalves-rocha',
  linkedinLabel: 'linkedin.com/in/gabriel-goncalves-rocha',
  whatsapp: 'https://wa.me/5541997300357',
  whatsappLabel: '+55 41 99730-0357',
  cv: 'utils/Gabriel Gonçalves da Rocha.pdf',
} as const;

export const NAV = [
  { id: 'iniciacao', label: 'Iniciação' },
  { id: 'trajetoria', label: 'Trajetória' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'alem', label: 'Além do trabalho' },
  { id: 'contato', label: 'Contato' },
] as const;

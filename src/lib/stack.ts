/**
 * Stacks exibidas no verso do cartão do GitHub.
 * Fonte: seção "Stack" do README do perfil (github.com/GabrielR0cha). Edite à vontade.
 *
 * `icon`: nome do arquivo em public/icons/stack/ (ícones do Devicon, licença MIT).
 * Sem ícone, o chip mostra uma sigla (`mono`).
 */
export interface StackItem {
  name: string;
  icon?: string;
  mono?: string;
}

export const STACK: Array<{ area: string; items: StackItem[] }> = [
  {
    area: 'Dados & IA',
    items: [
      { name: 'Python', icon: 'python' },
      { name: 'SQL', mono: 'SQL' },
      { name: 'PostgreSQL', icon: 'postgresql' },
      { name: 'MySQL', icon: 'mysql' },
      { name: 'MongoDB', icon: 'mongodb' },
      { name: 'Redis', icon: 'redis' },
      { name: 'RAG', mono: 'RAG' },
    ],
  },
  {
    area: 'Back-end',
    items: [
      { name: 'C#', icon: 'csharp' },
      { name: '.NET / ASP.NET', icon: 'dot-net' },
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'NestJS', icon: 'nestjs' },
      { name: 'PHP', icon: 'php' },
      { name: 'Laravel', icon: 'laravel' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'JavaScript', icon: 'javascript' },
    ],
  },
  {
    area: 'Mensageria e infra',
    items: [
      { name: 'Apache Kafka', icon: 'apachekafka' },
      { name: 'Kong', mono: 'K' },
      { name: 'Docker', icon: 'docker' },
      { name: 'Git', icon: 'git' },
      { name: 'GitLab CI/CD', icon: 'gitlab' },
      { name: 'GitHub', icon: 'github' },
    ],
  },
  {
    area: 'Front-end',
    items: [
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'HTML', icon: 'html5' },
      { name: 'CSS', icon: 'css3' },
    ],
  },
  {
    area: 'ERP e legado',
    items: [
      { name: 'TOTVS Protheus', mono: 'P' },
      { name: 'ADVPL / TL++', icon: 'advpl' },
      { name: 'Delphi', icon: 'delphi' },
    ],
  },
  {
    area: 'Outras',
    items: [
      { name: 'Rust', icon: 'rust' },
      { name: 'WebAssembly', icon: 'wasm' },
    ],
  },
];

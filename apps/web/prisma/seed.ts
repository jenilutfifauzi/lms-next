import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://lms:***@localhost:5433/lms_db'
const adapter = new PrismaPg({ connectionString: DATABASE_URL })
const db = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding database...')

  // Clean up
  await db.paymentEvent.deleteMany()
  await db.order.deleteMany()
  await db.progress.deleteMany()
  await db.enrollment.deleteMany()
  await db.reply.deleteMany()
  await db.thread.deleteMany()
  await db.lesson.deleteMany()
  await db.chapter.deleteMany()
  await db.course.deleteMany()
  await db.user.deleteMany()

  // Admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await db.user.create({
    data: {
      name: 'Admin LMS',
      email: 'admin@lms.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })
  console.log('✅ Admin user created:', admin.email)

  // Demo student
  const studentPassword = await bcrypt.hash('student123', 12)
  const student = await db.user.create({
    data: {
      name: 'Budi Santoso',
      email: 'budi@example.com',
      password: studentPassword,
      role: 'STUDENT',
    },
  })
  console.log('✅ Student user created:', student.email)

  // Course 1: React (Published)
  const course1 = await db.course.create({
    data: {
      title: 'Belajar React dari Nol hingga Mahir',
      slug: 'belajar-react-dari-nol',
      description:
        'Kuasai React JS dari dasar hingga advanced. Pelajari hooks, state management, routing, dan deployment aplikasi React modern.',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=640',
      price: 0,
      level: 'Beginner',
      published: true,
      chapters: {
        create: [
          {
            title: 'Pengenalan React',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Apa itu React?',
                  slug: 'apa-itu-react',
                  order: 1,
                  videoUrl: 'https://www.youtube.com/watch?v=SqcY0GlETPk',
                  duration: 480,
                  isFree: true,
                  content:
                    '## Apa itu React?\n\nReact adalah library JavaScript untuk membangun antarmuka pengguna (UI). React dikembangkan oleh Meta (Facebook).\n\n### Keunggulan React\n- Component-based architecture\n- Virtual DOM untuk performa optimal\n- Ekosistem yang besar\n- Didukung komunitas yang aktif',
                },
                {
                  title: 'Setup Environment React',
                  slug: 'setup-environment-react',
                  order: 2,
                  videoUrl: 'https://www.youtube.com/watch?v=5ZdHfJVAY-s',
                  duration: 600,
                  isFree: true,
                  content:
                    '## Setup Environment\n\nKita akan menyiapkan environment untuk development React menggunakan Vite.\n\n```bash\nnpm create vite@latest my-app -- --template react-ts\ncd my-app\nnpm install\nnpm run dev\n```',
                },
                {
                  title: 'Komponen Pertama Anda',
                  slug: 'komponen-pertama-anda',
                  order: 3,
                  videoUrl: 'https://www.youtube.com/watch?v=RGKi6LSPDLU',
                  duration: 720,
                  isFree: false,
                  content:
                    '## Membuat Komponen React\n\nKomponen adalah blok bangunan utama React. Setiap komponen adalah fungsi JavaScript yang mengembalikan JSX.',
                },
                {
                  title: 'JSX dan Props',
                  slug: 'jsx-dan-props',
                  order: 4,
                  videoUrl: 'https://www.youtube.com/watch?v=7fPXI_MnBOY',
                  duration: 810,
                  isFree: false,
                  content:
                    '## JSX\n\nJSX adalah sintaks ekstensi JavaScript yang memungkinkan kita menulis markup HTML di dalam JavaScript.\n\n## Props\n\nProps adalah cara untuk meneruskan data dari komponen induk ke komponen anak.',
                },
              ],
            },
          },
          {
            title: 'React Hooks',
            order: 2,
            lessons: {
              create: [
                {
                  title: 'useState Hook',
                  slug: 'usestate-hook',
                  order: 1,
                  videoUrl: 'https://www.youtube.com/watch?v=O6P86uwfdR0',
                  duration: 900,
                  isFree: false,
                  content:
                    '## useState\n\n`useState` adalah hook paling dasar di React untuk mengelola state lokal komponen.',
                },
                {
                  title: 'useEffect Hook',
                  slug: 'useeffect-hook',
                  order: 2,
                  videoUrl: 'https://www.youtube.com/watch?v=0ZJgIjIuY7U',
                  duration: 1020,
                  isFree: false,
                  content: '## useEffect\n\nDigunakan untuk side effects seperti data fetching, subscriptions, atau DOM manipulation.',
                },
                {
                  title: 'useContext Hook',
                  slug: 'usecontext-hook',
                  order: 3,
                  videoUrl: 'https://www.youtube.com/watch?v=5LrDIWkK_Bc',
                  duration: 840,
                  isFree: false,
                  content: '## useContext\n\nMemungkinkan konsumsi data dari React Context tanpa prop drilling.',
                },
                {
                  title: 'Custom Hooks',
                  slug: 'custom-hooks',
                  order: 4,
                  videoUrl: 'https://www.youtube.com/watch?v=Jl4q2b-RHxk',
                  duration: 960,
                  isFree: false,
                  content: '## Custom Hooks\n\nCustom hooks memungkinkan kita mengekstrak logika stateful ke fungsi yang dapat digunakan kembali.',
                },
              ],
            },
          },
          {
            title: 'Routing dengan React Router',
            order: 3,
            lessons: {
              create: [
                {
                  title: 'Instalasi React Router',
                  slug: 'instalasi-react-router',
                  order: 1,
                  videoUrl: 'https://www.youtube.com/watch?v=Ul3y1LXxzdU',
                  duration: 540,
                  isFree: false,
                  content: '## React Router v6\n\nInstalasi: `npm install react-router-dom`',
                },
                {
                  title: 'Route dan Link',
                  slug: 'route-dan-link',
                  order: 2,
                  videoUrl: 'https://www.youtube.com/watch?v=XBRLVRjZ3CQ',
                  duration: 720,
                  isFree: false,
                  content: '## Route\n\nKomponen `<Route>` mendefinisikan jalur URL dan komponen yang akan dirender.',
                },
                {
                  title: 'Dynamic Routes',
                  slug: 'dynamic-routes',
                  order: 3,
                  videoUrl: 'https://www.youtube.com/watch?v=F2JCjVSZlG0',
                  duration: 660,
                  isFree: false,
                  content: '## Dynamic Routes\n\nMenggunakan parameter URL: `/user/:id`',
                },
                {
                  title: 'Protected Routes',
                  slug: 'protected-routes',
                  order: 4,
                  videoUrl: 'https://www.youtube.com/watch?v=XcoS_o47vTo',
                  duration: 780,
                  isFree: false,
                  content: '## Protected Routes\n\nMelindungi route yang memerlukan autentikasi.',
                },
              ],
            },
          },
        ],
      },
    },
  })
  console.log('✅ Course 1 created:', course1.title)

  // Course 2: Next.js (Published paid course demo)
  const course2 = await db.course.create({
    data: {
      title: 'Next.js Full-Stack Development',
      slug: 'nextjs-fullstack-development',
      description:
        'Bangun aplikasi full-stack modern dengan Next.js App Router, Server Components, dan Prisma ORM. Dari pemula hingga deploy ke production.',
      thumbnail: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=640',
      price: 150000,
      level: 'Intermediate',
      published: true,
      chapters: {
        create: [
          {
            title: 'Pengenalan Next.js',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Apa itu Next.js?',
                  slug: 'apa-itu-nextjs',
                  order: 1,
                  videoUrl: 'https://www.youtube.com/watch?v=Sklc_fQBmcs',
                  duration: 600,
                  isFree: true,
                  content: '## Next.js\n\nNext.js adalah framework React yang powerful dengan fitur SSR, SSG, dan App Router.',
                },
                {
                  title: 'App Router vs Pages Router',
                  slug: 'app-router-vs-pages-router',
                  order: 2,
                  videoUrl: 'https://www.youtube.com/watch?v=DrxiNfbr63s',
                  duration: 750,
                  isFree: true,
                  content: '## App Router\n\nApp Router adalah pendekatan baru di Next.js yang mendukung React Server Components.',
                },
              ],
            },
          },
        ],
      },
    },
  })
  console.log('✅ Course 2 created:', course2.title)

  // Enroll student in course 1
  await db.enrollment.create({
    data: {
      userId: student.id,
      courseId: course1.id,
    },
  })
  console.log('✅ Student enrolled in course 1')

  console.log('\n🎉 Seeding complete!')
  console.log('Admin: admin@lms.com / admin123')
  console.log('Student: budi@example.com / student123')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())

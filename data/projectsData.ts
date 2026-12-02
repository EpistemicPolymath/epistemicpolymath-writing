interface Project {
  title: string
  description: string
  href?: string
  imgSrc?: string
}

const projectsData: Project[] = [
  {
    title: 'EpistemicPolymath on Twitch',
    description: `Poly always wanted to develop her social skills, especially knowing that she is autistic and struggles the most in that area. She started 
    streaming in 2018 and fell in love with the way it allows for active discussions and the establishment of a direct connection with supporters.
    Poly started out as a Jak speedrunner and took a break for mental health reasons. Now, she is back trying to rebuild her community, passion 
    and skill for speedrunning. Poly is also still open to playing a variety of games and often streams with her partner Taiga and good friends. She works hard to  
    constantly improve her communication skills, knowledge of streaming tools, and media production quality while fostering an open-minded and passionate 
    community.`,
    imgSrc: '/static/images/twitch.png',
    href: 'https://www.twitch.tv/EpistemicPolymath',
  },
  {
    title: 'EpistemicPolymath on Youtube',
    description: `Poly is working on storytelling-driven content on Youtube. She is interested in making podcasts and videos on 
    personal growth, disability issues, and her various learning pursuits.`,
    imgSrc: '/static/images/youtube.png',
    href: 'https://www.youtube.com/@EpistemicPolymath',
  },
  {
    title: 'EpistemicPolymath on GitHub',
    description: `Poly is always working on various side projects and sharing them on GitHub. She also works on projects using the streaming software Firebot.`,
    imgSrc: '/static/images/github.png',
    href: 'https://www.github.com/EpistemicPolymath',
  },
]

export default projectsData

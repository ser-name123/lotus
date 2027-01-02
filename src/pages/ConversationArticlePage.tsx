import {
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchJournalPosts, type DbJournalPost } from '../lib/db'

interface ConversationArticlePageProps {
  slug?: string
  onNavigate: (path: string) => void
}

export function ConversationArticlePage({
  slug = 'website',
  onNavigate,
}: ConversationArticlePageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [post, setPost] = useState<DbJournalPost | null>(null)

  useEffect(() => {
    fetchJournalPosts().then((rows) => {
      if (!rows) return
      const match = rows.find((r) => r.slug === slug)
      if (match) setPost(match)
    })
  }, [slug])

  const isDefaultWebsiteStory = slug === 'website' && (!post || post.slug === 'website')

  const handleBack = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/conversations')
  }

  return (
    <main className="article-page" ref={pageRef}>
      {/* Title Banner */}
      <section className="store-banner" aria-label="Conversations header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">CONVERSATIONS</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-regular">
            Journal | Stories | Documentation
          </span>
        </div>
      </section>

      {/* Article Container */}
      <article className="article-container">
        <div className="article-header-grid" data-reveal>
          <div className="article-header-spacer" aria-hidden="true" />
          <div className="article-header-row">
            <div>
              <h2 className="article-title">{post?.title || 'WEBSITE'}</h2>
              <p className="article-date">{post?.publish_date || '22.12.26'}</p>
            </div>

            <a
              href="/conversations"
              className="register-back-link"
              data-text="BACK TO CONVERSATIONS"
              onClick={handleBack}
            >
              BACK TO CONVERSATIONS
            </a>
          </div>
        </div>

        <div className="article-body-grid">
          <div className="article-namaste-col" data-reveal>
            <img
              src="/assets/namaste.png"
              alt="नमस्ते"
              className="article-namaste-img"
            />
          </div>

          <div className="article-copy-col" data-reveal>
            {!isDefaultWebsiteStory && post && post.body_paragraphs.length > 0 ? (
              <>
                {post.body_paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
                {post.signoff_text && (
                  <div className="article-closing-row">
                    <div className="article-signoff">
                      <p>{post.signoff_text}</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <p>
                  Hello, hello!
                  <br />
                  How are you all doing?
                  <br />
                  Finally, the first story is here, one I have wanted to write
                  for a long time.
                </p>

                <p>
                  A lot of people have asked me this for years: why don&apos;t
                  we have a website?
                  <br />
                  There were a couple of websites before this one, when we were
                  still learning and understanding. There were elaborate stories
                  and incidents while making them. It scared me, and I was very
                  sceptical about whether I ever wanted a website. I was quite
                  clear that I didn&apos;t want to sell, but there was still the
                  question of a website. Well, you know it&apos;s important.
                </p>

                <p>
                  Recently, we were planning an event, and I realised I had no
                  way to ask people to register. No website, no payment page,
                  nothing to send them to. That is when I decided.
                  <br />
                  There was one thing I was sure about: I do not want to sell
                  clothes on it. Clothes should be touched, tried on,
                  experienced and talked about over chai. A screen cannot do
                  them justice.
                  <br />
                  So we concluded that we would make a website for our events,
                  our services and a little about who we are.
                  <br />
                  Then came the hard part. We spoke to agencies. Everyone had a
                  different idea and a different platform. It took us a few
                  nights to decide, and more than once I thought, &ldquo;Let us
                  just drop it.&rdquo;
                </p>

                <p>
                  But here it is. I hope it makes sense to you. I hope it feels
                  like us.
                  <br />
                  We are not a brand that talks from far away. We are the people
                  you meet at the store. We like sitting with you, having chai
                  and hearing your stories. And if you like something, you buy
                  it.
                  <br />
                  That is all.
                </p>

                <div className="article-closing-row">
                  <p>
                    I will try to keep this space as warm as the store. :)
                    <br />
                    Thank you so much for all your support.
                  </p>

                  <div className="article-signoff">
                    <p>
                      Lots of <span className="article-love">LO VE ,</span>
                    </p>
                    <p>Chetan</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </article>
    </main>
  )
}

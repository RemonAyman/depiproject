import { Link, useNavigate } from "react-router-dom";
import { fields, cities, steps, reasons, reviews, openMatches } from "../data/homeData.js";

function playersLabel(count) {
  if (count === 1) return "متبقي لاعب واحد";
  if (count === 2) return "متبقي لاعبان";
  if (count >= 3 && count <= 10) return `متبقي ${count} لاعبين`;
  return `متبقي ${count} لاعبًا`;
}

export default function Home() {
  const navigate = useNavigate();

  function handleCityClick(event, govName) {
    event.preventDefault();
    const query = new URLSearchParams({ governorate: govName });
    navigate(`/slots?${query.toString()}`);
  }

  return (
    <div className="home-page">
      <a className="skip" href="#main">
        تخطَّ إلى المحتوى
      </a>

      <main id="main">
        <section className="hero" id="home">
          <div className="bg">
            <img
              src="https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1800&q=80"
              alt=""
              loading="eager"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div className="shade"></div>
          <svg className="lines" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="400" cy="200" r="90" />
              <line x1="400" y1="0" x2="400" y2="400" />
              <rect x="-2" y="110" width="140" height="180" />
              <rect x="662" y="110" width="140" height="180" />
            </g>
          </svg>

          <div className="wrap intro">
            <p className="badge">
              <i className="fa-solid fa-location-dot"></i> أكثر من 200 ملعب في 15 محافظة
            </p>
            <h1 className="headline">احجز ملعبك.. وابدأ المباراة!</h1>
            <p className="sub">اكتشف أفضل ملاعب كرة القدم بالقرب منك واحجز ملعبك بسهولة وفي دقائق.</p>
            <div className="cta">
              <Link to="/slots" className="btn primary big">
                احجز ميعاد
              </Link>
              <a href="#fields" className="btn glass big">
                استكشف الملاعب
              </a>
              <a href="#how" className="btn glass big">
                اعرف المزيد
              </a>
            </div>
          </div>
        </section>

        <section className="section" id="fields">
          <div className="wrap">
            <header className="head">
              <h2 className="title">ملاعب مميزة</h2>
              <p className="desc">ملاعب مجهزة بالكامل، مختارة بعناية من لاعبين مثلك.</p>
            </header>

            <div className="grid four">
              {fields.map((field) => (
                <article className="card field" key={field.id}>
                  <div className="media photo">
                    <img src={field.img} alt={field.name} loading="lazy" />
                    <span className="tag">{field.tag}</span>
                  </div>
                  <div className="info">
                    <h3 className="name">{field.name}</h3>
                    <p className="where">
                      <i className="fa-solid fa-location-dot"></i> {field.where}
                    </p>
                    <div className="row">
                      <span className="rating">
                        <i className="fa-solid fa-star"></i> {field.rating}
                        <small> ({field.reviews})</small>
                      </span>
                      <span className="price">
                        <strong>{field.price}</strong> ج.م / ساعة
                      </span>
                    </div>
                    <ul className="chips">
                      {field.chips.map((chip) => (
                        <li key={chip.text}>
                          <i className={chip.icon}></i> {chip.text}
                        </li>
                      ))}
                    </ul>
                    <div className="btns">
                      <Link to={`/slots?governorate=${encodeURIComponent(field.gov)}`} className="btn outline small">
                        عرض المواعيد
                      </Link>
                      <Link to={`/slots?governorate=${encodeURIComponent(field.gov)}`} className="btn primary small">
                        احجز ميعاد
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="matches">
          <div className="wrap">
            <header className="head">
              <h2 className="title">مباريات مفتوحة قريبة</h2>
              <p className="desc">لسه فيه أماكن فاضية في مباريات قريبة منك. انضم وكمل التشكيلة.</p>
            </header>

            <div className="grid three">
              {openMatches.map((match) => (
                <article className="card" key={match.id}>
                  <div className="info">
                    <h3 className="name">{match.fieldName}</h3>
                    <p className="where">
                      <i className="fa-solid fa-location-dot"></i> {match.location}
                    </p>
                    <ul className="chips">
                      <li>
                        <i className="fa-regular fa-calendar"></i> {match.date}
                      </li>
                      <li>
                        <i className="fa-regular fa-clock"></i> {match.time}
                      </li>
                      <li>{match.format}</li>
                      <li>{match.level}</li>
                    </ul>
                    <div className="row">
                      <span>{playersLabel(match.playersNeeded)}</span>
                      <span className="price">
                        <strong>{match.pricePerPlayer}</strong> ج.م / لاعب
                      </span>
                    </div>
                    <div className="btns">
                      <Link to="/slots" className="btn primary small">
                        انضم للمباراة
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section alt" id="locations">
          <div className="wrap">
            <header className="head">
              <h2 className="title">أشهر المدن</h2>
              <p className="desc">اختر مدينتك وشاهد الملاعب المتاحة فيها.</p>
            </header>

            <div className="grid three">
              {cities.map((city) => (
                <a key={city.gov} href="#home" className="city" onClick={(event) => handleCityClick(event, city.gov)}>
                  <div className="media pic">
                    <img src={city.img} alt="" loading="lazy" />
                  </div>
                  <div className="label">
                    <h3>{city.gov}</h3>
                    <span>{city.count}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="how">
          <div className="wrap">
            <header className="head">
              <h2 className="title">كيفية الحجز</h2>
              <p className="desc">ثلاث خطوات بسيطة وتكون في الملعب.</p>
            </header>

            <ol className="steps">
              {steps.map((step) => (
                <li className="card step" key={step.title}>
                  <span className="icon">
                    <i className={step.icon}></i>
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section dark" id="why">
          <div className="wrap why">
            <div className="lead">
              <h2 className="title">لماذا ملعبك؟</h2>
              <p className="desc">صممنا المنصة لتوفر وقتك، من البحث حتى صافرة البداية.</p>
            </div>
            <ul className="reasons">
              {reasons.map((reason) => (
                <li key={reason.title}>
                  <span className="sign">
                    <i className={reason.icon}></i>
                  </span>
                  <div>
                    <h3>{reason.title}</h3>
                    <p>{reason.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id="reviews">
          <div className="wrap">
            <header className="head">
              <h2 className="title">آراء اللاعبين</h2>
              <p className="desc">تجارب حقيقية من لاعبين حجزوا عبر ملعبك.</p>
            </header>

            <div className="grid three">
              {reviews.map((review) => (
                <figure className="card review" key={review.name}>
                  <div className="stars" aria-label={`تقييم ${review.stars} من 5`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={star <= review.stars ? "fa-solid fa-star" : "fa-regular fa-star"}
                      ></i>
                    ))}
                  </div>
                  <blockquote>{review.text}</blockquote>
                  <figcaption>
                    <span className="avatar">{review.letter}</span>
                    <div>
                      <strong>{review.name}</strong>
                      <small>{review.city}</small>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { steps, reasons, reviews } from "../data/homeData.js";
import { API } from "../../../lib/api.js";

const CITY_IMAGES = {
  "القاهرة": "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=75",
  "الجيزة": "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=75",
  "الإسكندرية": "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=800&q=75",
};
const DEFAULT_CITY_IMAGE =
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=75";

const AMENITY_ICONS = {
  "إضاءة": "fa-regular fa-lightbulb",
  "باركنج": "fa-solid fa-square-parking",
  "غرف ملابس": "fa-solid fa-shirt",
  "كافيه": "fa-solid fa-mug-hot",
  "مدرجات": "fa-solid fa-chair",
};

function hourLabel(hour) {
  const h = Number(hour) % 24;
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
}

function arabicDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = String(dateStr).split("-").map(Number);
  if (!y || !m || !d) return String(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

function playersLabel(count) {
  if (count === 1) return "متبقي لاعب واحد";
  if (count === 2) return "متبقي لاعبان";
  if (count >= 3 && count <= 10) return `متبقي ${count} لاعبين`;
  return `متبقي ${count} لاعبًا`;
}

export default function Home() {
  const navigate = useNavigate();

  // بيانات الصفحة الرئيسية بتيجي من نفس مصدر الموقع (الـ API) — مفيش داتا ثابتة
  const [pitches, setPitches] = useState([]);
  const [openSlots, setOpenSlots] = useState([]);
  const [homeError, setHomeError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const [pitchesRes, slotsRes] = await Promise.all([
          fetch(`${API}/pitches?pageSize=100`),
          fetch(`${API}/slots?status=needs_players`),
        ]);
        const pitchesData = pitchesRes.ok ? await pitchesRes.json() : { items: [] };
        const slotsData = slotsRes.ok ? await slotsRes.json() : [];
        if (!alive) return;
        setPitches(Array.isArray(pitchesData?.items) ? pitchesData.items : []);
        setOpenSlots(
          (Array.isArray(slotsData) ? slotsData : []).filter(
            (slot) => slot.status === "needs_players" && !slot.isPast
          )
        );
        setHomeError("");
      } catch {
        if (alive) setHomeError("تعذر تحميل الملاعب من الخادم دلوقتي.");
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  const featuredFields = useMemo(
    () =>
      [...pitches]
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 4),
    [pitches]
  );

  const nearestMatches = useMemo(() => openSlots.slice(0, 3), [openSlots]);

  const cities = useMemo(() => {
    const counts = new Map();
    for (const pitch of pitches) {
      const gov = String(pitch.governorate || "").trim();
      if (!gov) continue;
      counts.set(gov, (counts.get(gov) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([gov, count]) => ({ gov, count, img: CITY_IMAGES[gov] || DEFAULT_CITY_IMAGE }));
  }, [pitches]);

  const governoratesCount = useMemo(
    () => new Set(pitches.map((p) => String(p.governorate || "").trim()).filter(Boolean)).size,
    [pitches]
  );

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
              <i className="fa-solid fa-location-dot"></i>{" "}
              {pitches.length > 0
                ? `${pitches.length} ملعب في ${governoratesCount} محافظة`
                : "احجز ملعبك في القاهرة والجيزة والإسكندرية"}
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

            {homeError ? <p className="desc">{homeError}</p> : null}

            {!homeError && featuredFields.length === 0 ? (
              <p className="desc">لسه مفيش ملاعب مسجلة على المنصة.</p>
            ) : null}

            <div className="grid four">
              {featuredFields.map((field) => (
                <article className="card field" key={field.id}>
                  <div className="media photo">
                    {field.imageUrl ? (
                      <img src={field.imageUrl} alt={field.name} loading="lazy" />
                    ) : (
                      <img src={DEFAULT_CITY_IMAGE} alt="" loading="lazy" />
                    )}
                    <span className="tag">{field.pitchSize || "ملعب"}</span>
                  </div>
                  <div className="info">
                    <h3 className="name">{field.name}</h3>
                    <p className="where">
                      <i className="fa-solid fa-location-dot"></i>{" "}
                      {[field.district, field.governorate].filter(Boolean).join("، ")}
                    </p>
                    <div className="row">
                      <span className="rating">
                        <i className="fa-solid fa-star"></i> {Number(field.rating || 0).toFixed(1)}
                        <small> ({field.reviewsCount || 0})</small>
                      </span>
                      <span className="price">
                        <strong>{field.pricePerHour}</strong> ج.م / ساعة
                      </span>
                    </div>
                    <ul className="chips">
                      {(field.amenities || []).slice(0, 3).map((amenity) => (
                        <li key={amenity}>
                          <i className={AMENITY_ICONS[amenity] || "fa-solid fa-check"}></i> {amenity}
                        </li>
                      ))}
                    </ul>
                    <div className="btns">
                      <Link to={`/slots?pitch=${encodeURIComponent(field.id)}`} className="btn outline small">
                        عرض المواعيد
                      </Link>
                      <Link to={`/slots?pitch=${encodeURIComponent(field.id)}`} className="btn primary small">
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

            {nearestMatches.length === 0 ? (
              <p className="desc">
                مفيش مباريات ناقصة لاعيبة دلوقتي — تقدر تحجز ملعب كامل من «احجز ميعاد».
              </p>
            ) : null}

            <div className="grid three">
              {nearestMatches.map((match) => {
                const taken = (match.joinedPlayers || []).length;
                const needed = Math.max(0, Number(match.totalCapacity || 0) - taken);
                const perPlayer = match.totalCapacity
                  ? Math.ceil(Number(match.hourlyPrice || match.price || 0) / Number(match.totalCapacity))
                  : 0;
                return (
                  <article className="card" key={match.id}>
                    <div className="info">
                      <h3 className="name">{match.pitch?.name || "ملعب"}</h3>
                      <p className="where">
                        <i className="fa-solid fa-location-dot"></i>{" "}
                        {[match.pitch?.district, match.pitch?.governorate].filter(Boolean).join("، ")}
                      </p>
                      <ul className="chips">
                        <li>
                          <i className="fa-regular fa-calendar"></i> {arabicDate(match.dateStr)}
                        </li>
                        <li>
                          <i className="fa-regular fa-clock"></i> {hourLabel(match.startHour)}
                        </li>
                        <li>{match.format}</li>
                      </ul>
                      <div className="row">
                        <span>{playersLabel(needed)}</span>
                        <span className="price">
                          <strong>{perPlayer}</strong> ج.م / لاعب
                        </span>
                      </div>
                      <div className="btns">
                        <Link
                          to={`/slots?pitch=${encodeURIComponent(match.pitchId)}&date=${encodeURIComponent(match.dateStr)}`}
                          className="btn primary small"
                        >
                          انضم للمباراة
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section alt" id="locations">
          <div className="wrap">
            <header className="head">
              <h2 className="title">أشهر المدن</h2>
              <p className="desc">اختر مدينتك وشاهد الملاعب المتاحة فيها.</p>
            </header>

            {cities.length === 0 ? (
              <p className="desc">لسه مفيش محافظات مسجلة على المنصة.</p>
            ) : null}

            <div className="grid three">
              {cities.map((city) => (
                <a key={city.gov} href="#home" className="city" onClick={(event) => handleCityClick(event, city.gov)}>
                  <div className="media pic">
                    <img src={city.img} alt="" loading="lazy" />
                  </div>
                  <div className="label">
                    <h3>{city.gov}</h3>
                    <span>{city.count} ملعب</span>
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

import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { governorates } from "../data/governorates.js";
import { fields } from "../data/homeData.js";

function matchesArea(field, area) {
  if (!area || area === "الكل") return true;
  return (
    field.area === area ||
    field.gov === area ||
    field.where.includes(area) ||
    field.area.includes(area) ||
    field.gov.includes(area)
  );
}

function matchesSize(field, size) {
  if (!size || size === "الكل") return true;
  return field.tag === size;
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const area = params.get("area") || "";
  const date = params.get("date") || "";
  const size = params.get("size") || "الكل";

  const results = useMemo(
    () => fields.filter((field) => matchesArea(field, area) && matchesSize(field, size)),
    [area, size],
  );

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next);
  }

  const dateLabel = date
    ? `الملاعب المتاحة للحجز يوم ${date.split("-").reverse().join("/")}`
    : "كل الملاعب المتاحة للحجز";

  return (
    <div>
      <main className="section" id="main">
        <div className="wrap">
          <header className="head">
            <h1 className="title">ابحث عن ملعب</h1>
            <p className="desc">
              {dateLabel}. ظهر {results.length} {results.length === 1 ? "ملعب" : "ملاعب"}.
            </p>
          </header>

          <form
            className="search"
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <div className="box">
              <label htmlFor="search-area">
                <i className="fa-solid fa-map-pin"></i> المنطقة
              </label>
              <select id="search-area" name="area" value={area} onChange={(event) => updateFilter("area", event.target.value)}>
                <option value="">كل المناطق</option>
                <optgroup label="المحافظات">
                  {Object.keys(governorates).map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </optgroup>
                {Object.entries(governorates).map(([gov, areas]) => (
                  <optgroup key={`${gov}-areas`} label={`مناطق ${gov}`}>
                    {areas.map((item) => (
                      <option key={`${gov}-${item}`} value={item}>
                        {item}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="box">
              <label htmlFor="search-date">
                <i className="fa-regular fa-calendar"></i> التاريخ
              </label>
              <input
                type="date"
                id="search-date"
                name="date"
                value={date}
                onChange={(event) => updateFilter("date", event.target.value)}
              />
            </div>

            <div className="box">
              <label htmlFor="search-size">
                <i className="fa-solid fa-people-group"></i> حجم الملعب
              </label>
              <select id="search-size" name="size" value={size} onChange={(event) => updateFilter("size", event.target.value)}>
                <option value="الكل">الكل</option>
                <option value="خماسي">خماسي</option>
                <option value="سباعي">سباعي</option>
              </select>
            </div>

            <button type="submit" className="btn primary go">
              <i className="fa-solid fa-magnifying-glass"></i> تحديث النتائج
            </button>
          </form>

          {results.length === 0 ? (
            <p className="desc">لا توجد ملاعب مطابقة لبحثك. جرّب منطقة تانية أو غيّر حجم الملعب.</p>
          ) : (
            <div className="grid four" style={{ marginTop: "1.5rem" }}>
              {results.map((field) => (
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
                      <Link
                        to={`/booking?id=${field.id}${date ? `&date=${encodeURIComponent(date)}` : ""}`}
                        className="btn primary small"
                      >
                        احجز الآن
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

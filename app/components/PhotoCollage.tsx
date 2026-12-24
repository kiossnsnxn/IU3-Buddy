/**
 * Фото-коллаж студентов (бакалавриат / магистратура).
 * Раскладка как в макете: крупный портрет слева в синей рамке на всю высоту,
 * справа мозаика 2×2 с разной шириной (узкое+широкое / широкое+узкое).
 */
const IMG = "h-full w-full rounded-card object-cover";

export function PhotoCollage() {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 lg:aspect-[99/55] lg:grid-cols-12 lg:grid-rows-2">
      {/* Портрет слева */}
      <img
        src="/images/programs/student1.webp"
        alt=""
        loading="lazy"
        className={`col-span-2 row-span-2 aspect-[3/4] lg:col-span-5 lg:aspect-auto ${IMG}`}
      />

      {/* Верхний ряд: узкое + широкое */}
      <img
        src="/images/programs/student2.webp"
        alt=""
        loading="lazy"
        className={`aspect-[4/3] lg:col-span-3 lg:aspect-auto ${IMG}`}
      />
      <img
        src="/images/programs/student5.webp"
        alt=""
        loading="lazy"
        className={`aspect-[4/3] lg:col-span-4 lg:aspect-auto ${IMG}`}
      />

      {/* Нижний ряд: широкое + узкое */}
      <img
        src="/images/programs/student3.webp"
        alt=""
        loading="lazy"
        className={`aspect-[4/3] lg:col-span-4 lg:aspect-auto ${IMG}`}
      />
      <img
        src="/images/programs/student4.webp"
        alt=""
        loading="lazy"
        className={`aspect-[4/3] lg:col-span-3 lg:aspect-auto ${IMG}`}
      />
    </div>
  );
}

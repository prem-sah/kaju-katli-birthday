
import React, { useState } from "react";
import "./OurStoryGallery.css";

const chapters = [
  {
    id: 1,
    emoji: "🌷",
    title: "The Beginning",
    subtitle: "Where our beautiful story began",
    nepali: "जहाँ हाम्रो सुन्दर कथा सुरु भयो।",
    photos: [
      {
        image: "/images/beginning1.jpg",
        caption: "The day everything became special ❤️",
        nepali: "त्यो दिन, जुन दिन सबै कुरा विशेष बन्यो।",
      },
      {
        image: "/images/beginning2.jpg",
        caption: "A beautiful memory to keep forever.",
        nepali: "सधैँ मनमा राख्ने एउटा सुन्दर सम्झना।",
      },
    ],
  },
  {
    id: 2,
    emoji: "❤️",
    title: "The Little Things",
    subtitle: "Small moments, endless happiness",
    nepali: "साना कुराहरूमा लुकेको ठूलो खुसी।",
    photos: [
      {
        image: "/images/little1.jpg",
        caption: "It's always the little things.",
        nepali: "खुसी सधैँ साना कुराहरूमा लुकेको हुन्छ।",
      },
      {
        image: "/images/little2.jpg",
        caption: "Every little moment means so much.",
        nepali: "हरेक सानो पल मेरो लागि विशेष छ।",
      },
    ],
  },
  {
    id: 3,
    emoji: "🧸",
    title: "The Smiles",
    subtitle: "Your smile is my favourite memory",
    nepali: "तिम्रो मुस्कान मेरो मनपर्ने सम्झना हो।",
    photos: [
      {
        image: "/images/smiles1.jpg",
        caption: "Never stop smiling, my favourite person.",
        nepali: "सधैँ यसरी नै मुस्कुराइरहनू।",
      },
      {
        image: "/images/smiles2.jpg",
        caption: "Your happiness makes my world beautiful.",
        nepali: "तिम्रो खुसीले मेरो संसार सुन्दर बनाउँछ।",
      },
    ],
  },
  {
    id: 4,
    emoji: "💗",
    title: "Today and Always",
    subtitle: "A beautiful story with no ending",
    nepali: "आज, भोलि र सधैँभरि।",
    photos: [
      {
        image: "/images/always1.jpg",
        caption: "More memories are waiting for us.",
        nepali: "हामीलाई अझै धेरै सुन्दर सम्झनाहरूले पर्खिरहेका छन्।",
      },
      {
        image: "/images/always2.jpg",
        caption: "You will always be my favourite person.",
        nepali: "तिमी सधैँ मेरो सबैभन्दा प्रिय व्यक्ति रहनेछौ।",
      },
    ],
  },
];

export default function OurStoryGallery() {
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  return (
    <div className="story-gallery">
      <header className="gallery-header">
        <span className="gallery-label">OUR BEAUTIFUL MEMORIES ✨</span>
        <h1>Our Story, One Memory at a Time</h1>
        <p>
          Every picture holds a little piece of my heart.
          <br />
          हरेक सम्झनामा तिमी छौ। ❤️
        </p>
      </header>

      {chapters.map((chapter) => (
        <section className="story-chapter" key={chapter.id}>
          <div className="chapter-heading">
            <span className="chapter-emoji">{chapter.emoji}</span>
            <div>
              <h2>{chapter.title}</h2>
              <p>{chapter.subtitle}</p>
              <small>{chapter.nepali}</small>
            </div>
          </div>

          <div className="memory-grid">
            {chapter.photos.map((photo, index) => (
              <article className="memory-card" key={index}>
                <button
                  className="photo-button"
                  onClick={() => setSelectedPhoto(photo)}
                  aria-label={`View ${photo.caption}`}
                >
                  <img src={photo.image} alt={photo.caption} />
                  <span className="photo-zoom">♡ View Memory</span>
                </button>

                <div className="memory-caption">
                  <h3>{photo.caption}</h3>
                  <p>{photo.nepali}</p>
                  <span>With love, Sir 💗</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <footer className="gallery-footer">
        <h2>To many more beautiful memories 💗</h2>
        <p>तिमीसँग बिताउने हरेक पल विशेष छ।</p>
        <span>Forever yours, Sir ❤️</span>
      </footer>

      {selectedPhoto && (
        <div
          className="photo-modal"
          onClick={() => setSelectedPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
        >
          <button
            className="modal-close"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close photo"
          >
            ×
          </button>

          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedPhoto.image}
              alt={selectedPhoto.caption}
            />
            <h3>{selectedPhoto.caption}</h3>
            <p>{selectedPhoto.nepali}</p>
          </div>
        </div>
      )}
    </div>
  );
}

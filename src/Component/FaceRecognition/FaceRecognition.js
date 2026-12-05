import React from "react";
import "./FaceRecognition.css";

const FaceRecognition = ({ imageUrl, boxes = [] }) => {
  return (
    <div className="center ma">
      {imageUrl && (
        <div
          className="relative dib"
          style={{ position: "relative", display: "inline-block" }}
        >
          <img
            id="inputimage"
            alt="Detected faces"
            src={imageUrl}
            width="500"
            style={{ maxWidth: "100%", height: "auto", display: "block" }}
          />

          {boxes.map((box, index) => (
            <div
              key={index}
              className="bounding-box"
              style={{
                position: "absolute",
                top: `${box.topRow * 100}%`,
                right: `${(1 - box.rightCol) * 100}%`,
                bottom: `${(1 - box.bottomRow) * 100}%`,
                left: `${box.leftCol * 100}%`,
                border: "2px solid #00C8FF",
                boxSizing: "border-box",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FaceRecognition;

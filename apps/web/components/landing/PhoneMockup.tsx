"use client";
import { IPhoneMockup } from "react-device-mockup";

export default function PhoneMockup() {
  return (
    <IPhoneMockup screenWidth={230} frameColor="#1a1a1a" statusbarColor="#1a1a1a">
      <img
        src="https://picsum.photos/seed/croply-app-screen/460/960"
        alt="Croply App"
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </IPhoneMockup>
  );
}

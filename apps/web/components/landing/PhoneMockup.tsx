"use client";
import Image from "next/image";
import { IPhoneMockup } from "react-device-mockup";

export default function PhoneMockup() {
  return (
    <IPhoneMockup screenWidth={230} frameColor="#1a1a1a" statusbarColor="#1a1a1a">
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <Image
          src="https://res.cloudinary.com/diqurtmad/image/upload/v1777873076/IMG_20260504_110543_eaetkd.jpg"
          alt="Croply App"
          fill
          style={{ objectFit: "fill" }}
          sizes="230px"
        />
      </div>
    </IPhoneMockup>
  );
}

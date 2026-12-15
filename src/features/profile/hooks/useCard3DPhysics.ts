"use client";

import { MouseEvent, useRef, useState } from "react";
import {
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const TILT_SPRING = {
  stiffness: 260,
  damping: 24,
  mass: 0.55,
};

export function useCard3DPhysics(enabled = true) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Koordinat ternormalisasi dari pusat kartu (-0.5 hingga +0.5)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Koordinat persentase untuk pantulan kilauan cahaya (0% hingga 100%)
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(25);

  const smoothX = useSpring(rawX, TILT_SPRING);
  const smoothY = useSpring(rawY, TILT_SPRING);
  const smoothGlareX = useSpring(rawGlareX, TILT_SPRING);
  const smoothGlareY = useSpring(rawGlareY, TILT_SPRING);

  // Rotasi 3D Bingkai Utama
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [11, -11]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-11, 11]);

  // Pergeseran Parallax Lapisan 1: Background & Ornamen Garis (paling pelan)
  const bgX = useTransform(smoothX, [-0.5, 0.5], [5, -5]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  // Pergeseran Parallax Lapisan 2: Teks Raksasa di Belakang Foto
  const textX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const textY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  // Pergeseran Parallax Lapisan 3: Foto PNG Pengurus (melayang lebih cepat)
  const subjectX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const subjectY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  // Pergeseran Parallax Lapisan 4: Kapsul Nama & Tombol '+'
  const foregroundX = useTransform(smoothX, [-0.5, 0.5], [-22, 22]);
  const foregroundY = useTransform(smoothY, [-0.5, 0.5], [-16, 16]);

  // Gradien Kilauan Cahaya Dinamis (Specular Glare)
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.12) 34%, transparent 70%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;

    const normX = offsetX / width - 0.5;
    const normY = offsetY / height - 0.5;

    rawX.set(normX);
    rawY.set(normY);

    rawGlareX.set((offsetX / width) * 100);
    rawGlareY.set((offsetY / height) * 100);
  };

  const handleMouseEnter = () => {
    if (!enabled) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
    rawGlareX.set(50);
    rawGlareY.set(25);
  };

  return {
    cardRef,
    isHovered,
    rotateX,
    rotateY,
    bgX,
    bgY,
    textX,
    textY,
    subjectX,
    subjectY,
    foregroundX,
    foregroundY,
    glareBackground,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
  };
}
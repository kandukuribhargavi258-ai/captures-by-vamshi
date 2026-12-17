import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { studioApi } from '../services/api';
import type {
  BootstrapPayload,
  PortfolioCategory,
  PortfolioImage,
  ServicePackage,
  TestimonialItem,
  VideoFilm,
  WebsiteSettings,
} from '../types/studio';

interface StudioContextValue {
  loading: boolean;
  error: string | null;
  settings: WebsiteSettings | null;
  categories: PortfolioCategory[];
  featuredPortfolio: PortfolioImage[];
  portfolioPreview: PortfolioImage[];
  featuredFilms: VideoFilm[];
  services: ServicePackage[];
  testimonials: TestimonialItem[];
  refreshStudioData: () => Promise<void>;
  lightboxImages: PortfolioImage[];
  lightboxIndex: number | null;
  openLightbox: (images: PortfolioImage[], index: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: React.Dispatch<React.SetStateAction<number | null>>;
  activeFilm: VideoFilm | null;
  openFilmModal: (film: VideoFilm) => void;
  closeFilmModal: () => void;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lightboxImages, setLightboxImages] = useState<PortfolioImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFilm, setActiveFilm] = useState<VideoFilm | null>(null);

  const refreshStudioData = useCallback(async () => {
    try {
      setError(null);
      const res = await studioApi.getBootstrap();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load studio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStudioData();
  }, [refreshStudioData]);

  const openLightbox = useCallback((images: PortfolioImage[], index: number) => {
    setLightboxImages(images);
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const openFilmModal = useCallback((film: VideoFilm) => {
    setActiveFilm(film);
  }, []);

  const closeFilmModal = useCallback(() => {
    setActiveFilm(null);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        loading,
        error,
        settings: data?.settings || null,
        categories: data?.categories || [],
        featuredPortfolio: data?.featuredPortfolio || [],
        portfolioPreview: data?.portfolioPreview || [],
        featuredFilms: data?.featuredFilms || [],
        services: data?.services || [],
        testimonials: data?.testimonials || [],
        refreshStudioData,
        lightboxImages,
        lightboxIndex,
        openLightbox,
        closeLightbox,
        setLightboxIndex,
        activeFilm,
        openFilmModal,
        closeFilmModal,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider.');
  }
  return ctx;
}

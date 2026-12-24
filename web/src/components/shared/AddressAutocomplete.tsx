"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { searchAddress } from "@/lib/geocoding";

interface AddressAutocompleteProps {
  id?: string;
  value: string;
  onChange: (address: string) => void;
  onCoordsChange?: (lat: number, lng: number) => void;
  onStreetNumberChange?: (number: string) => void;
  placeholder?: string;
  city?: string;
  country?: string;
}

interface Suggestion {
  displayName: string;
  lat: number;
  lng: number;
  road?: string;
  houseNumber?: string;
}

export function AddressAutocomplete({
  id,
  value,
  onChange,
  onCoordsChange,
  onStreetNumberChange,
  placeholder,
  city,
  country,
}: AddressAutocompleteProps) {
  const t = useTranslations("address");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const debouncedSearch = useCallback(
    (q: string) => {
      clearTimeout(debounceRef.current);
      if (q.length < 3) {
        setSuggestions([]);
        setIsOpen(false);
        setNotFound(false);
        return;
      }

      debounceRef.current = setTimeout(async () => {
        setLoading(true);
        setNotFound(false);
        try {
          const results = await searchAddress(q, city, country);
          setSuggestions(results);
          setIsOpen(results.length > 0);
          setActiveIndex(-1);
          setNotFound(results.length === 0);
        } catch {
          setNotFound(true);
          setSuggestions([]);
        }
        setLoading(false);
      }, 300);
    },
    [city, country],
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    onChange(v);
    debouncedSearch(v);
  };

  const selectSuggestion = (suggestion: Suggestion) => {
    const street = suggestion.road ?? suggestion.displayName.split(",")[0]?.trim() ?? suggestion.displayName;
    onChange(street);
    setIsOpen(false);
    setSuggestions([]);
    onCoordsChange?.(suggestion.lat, suggestion.lng);
    if (suggestion.houseNumber) {
      onStreetNumberChange?.(suggestion.houseNumber);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1,
        );
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && suggestions[activeIndex]) {
          selectSuggestion(suggestions[activeIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (suggestions.length) setIsOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 200);
        }}
        placeholder={placeholder ?? t("placeholder")}
        className="input-field"
        autoComplete="off"
      />
      {loading && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 shadow-lg">
          {t("searching")}
        </div>
      )}
      {notFound && !loading && !suggestions.length && value.length >= 3 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 shadow-lg">
          {t("notFound")}
        </div>
      )}
      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {suggestions.map((s, i) => (
            <li
              key={`${s.lat}-${s.lng}-${i}`}
              onMouseDown={() => selectSuggestion(s)}
              className={`cursor-pointer px-4 py-2.5 text-sm hover:bg-surface-container-low ${
                i === activeIndex ? "bg-surface-container-low" : ""
              }`}
            >
              {s.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Location Input Component with Interactive Map
 * Allows users to select a location by:
 * - Clicking/dragging a marker on the map
 * - Entering coordinates manually
 * - Using browser geolocation
 */

import { useState, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import type { TagLocation } from '../types/database';

// Import leaflet fix for marker icons
import '../lib/leaflet-fix';

interface LocationInputProps {
  value: TagLocation;
  onChange: (location: TagLocation) => void;
  disabled?: boolean;
}

// Default location: Florida Keys
const DEFAULT_LOCATION: TagLocation = {
  lat: 24.786734541988906,
  lng: -81.60644531250001,
};

// Component to handle map click events
function MapClickHandler({ onLocationChange }: { onLocationChange: (loc: TagLocation) => void }) {
  useMapEvents({
    click(e) {
      onLocationChange({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
  });
  return null;
}

// Component to handle marker drag events
function DraggableMarker({
  position,
  onPositionChange,
}: {
  position: TagLocation;
  onPositionChange: (loc: TagLocation) => void;
}) {
  const map = useMap();

  // Center map on marker when position changes significantly
  useEffect(() => {
    const bounds = map.getBounds();
    const latLng = { lat: position.lat, lng: position.lng };
    if (!bounds.contains(latLng)) {
      map.setView(latLng, map.getZoom());
    }
  }, [position, map]);

  return (
    <Marker
      position={[position.lat, position.lng]}
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const pos = marker.getLatLng();
          onPositionChange({
            lat: pos.lat,
            lng: pos.lng,
          });
        },
      }}
    />
  );
}

export function LocationInput({ value, onChange, disabled = false }: LocationInputProps) {
  const { t } = useTranslation();
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Local state for input fields (allows typing without immediate updates)
  const [latInput, setLatInput] = useState(value.lat.toFixed(6));
  const [lngInput, setLngInput] = useState(value.lng.toFixed(6));

  // Update inputs when value prop changes
  useEffect(() => {
    setLatInput(value.lat.toFixed(6));
    setLngInput(value.lng.toFixed(6));
  }, [value.lat, value.lng]);

  const handleLocationChange = useCallback(
    (location: TagLocation) => {
      if (!disabled) {
        onChange(location);
        setLocationError(null);
      }
    },
    [onChange, disabled]
  );

  const handleLatChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLatInput(e.target.value);
  };

  const handleLngChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLngInput(e.target.value);
  };

  const handleLatBlur = () => {
    const lat = parseFloat(latInput);
    if (!isNaN(lat) && lat >= -90 && lat <= 90) {
      handleLocationChange({ ...value, lat });
    } else {
      setLatInput(value.lat.toFixed(6));
    }
  };

  const handleLngBlur = () => {
    const lng = parseFloat(lngInput);
    if (!isNaN(lng) && lng >= -180 && lng <= 180) {
      handleLocationChange({ ...value, lng });
    } else {
      setLngInput(value.lng.toFixed(6));
    }
  };

  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(t('location.locationError'));
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleLocationChange({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationError(t('location.locationError'));
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [handleLocationChange, t]);

  return (
    <div className="space-y-4">
      {/* Coordinate inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="latitude">{t('specimen.fields.latitude')}</Label>
          <Input
            id="latitude"
            type="text"
            inputMode="decimal"
            value={latInput}
            onChange={handleLatChange}
            onBlur={handleLatBlur}
            disabled={disabled}
            icon={<MapPin className="h-4 w-4" aria-hidden="true" />}
            aria-describedby="lat-hint"
          />
          <p id="lat-hint" className="text-xs text-muted-foreground">
            -90 to 90
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="longitude">{t('specimen.fields.longitude')}</Label>
          <Input
            id="longitude"
            type="text"
            inputMode="decimal"
            value={lngInput}
            onChange={handleLngChange}
            onBlur={handleLngBlur}
            disabled={disabled}
            icon={<MapPin className="h-4 w-4" aria-hidden="true" />}
            aria-describedby="lng-hint"
          />
          <p id="lng-hint" className="text-xs text-muted-foreground">
            -180 to 180
          </p>
        </div>
      </div>

      {/* Use current location button */}
      <Button
        type="button"
        variant="outline"
        onClick={handleUseCurrentLocation}
        disabled={disabled || isLocating}
        className="w-full sm:w-auto"
      >
        {isLocating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            {t('location.locating')}
          </>
        ) : (
          <>
            <Navigation className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('location.useCurrentLocation')}
          </>
        )}
      </Button>

      {/* Error message */}
      {locationError && (
        <p className="text-sm text-destructive" role="alert">
          {locationError}
        </p>
      )}

      {/* Map */}
      <div className="relative">
        <p className="text-sm text-muted-foreground mb-2">
          {t('location.dragMarker')}
        </p>
        <div
          className="h-[300px] sm:h-[400px] rounded-lg overflow-hidden border border-input"
          role="application"
          aria-label="Location selection map"
        >
          <MapContainer
            center={[value.lat, value.lng]}
            zoom={10}
            className="h-full w-full"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onLocationChange={handleLocationChange} />
            <DraggableMarker
              position={value}
              onPositionChange={handleLocationChange}
            />
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

export { DEFAULT_LOCATION };

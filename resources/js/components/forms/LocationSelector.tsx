import React, { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import axios from 'axios';

interface LocationSelectorProps {
    selectedProvince?: string;
    selectedCity?: string;
    onProvinceChange: (province: string) => void;
    onCityChange?: (city: string) => void;
    provinceError?: string;
    cityError?: string;
    includeCity?: boolean;
    required?: boolean;
}

interface Province {
    name: string;
}

interface City {
    name: string;
}

export default function LocationSelector({
    selectedProvince,
    selectedCity,
    onProvinceChange,
    onCityChange,
    provinceError,
    cityError,
    includeCity = false,
    required = false,
}: LocationSelectorProps) {
    const [provinces, setProvinces] = useState<string[]>([]);
    const [cities, setCities] = useState<string[]>([]);
    const [isLoadingProvinces, setIsLoadingProvinces] = useState(true);
    const [isLoadingCities, setIsLoadingCities] = useState(false);

    // Load provinces on component mount
    useEffect(() => {
        const loadProvinces = async () => {
            try {
                setIsLoadingProvinces(true);
                const response = await axios.get('/api/indonesia/provinces');
                if (response.data.success) {
                    setProvinces(response.data.data);
                }
            } catch (error) {
                console.error('Failed to load provinces:', error);
            } finally {
                setIsLoadingProvinces(false);
            }
        };

        loadProvinces();
    }, []);

    // Load cities when province changes
    useEffect(() => {
        if (selectedProvince && includeCity) {
            const loadCities = async () => {
                try {
                    setIsLoadingCities(true);
                    setCities([]);
                    if (onCityChange) {
                        onCityChange(''); // Reset city selection
                    }

                    const response = await axios.get('/api/indonesia/cities', {
                        params: { province: selectedProvince }
                    });

                    if (response.data.success) {
                        setCities(response.data.data);
                    }
                } catch (error) {
                    console.error('Failed to load cities:', error);
                } finally {
                    setIsLoadingCities(false);
                }
            };

            loadCities();
        } else {
            setCities([]);
            if (onCityChange) {
                onCityChange('');
            }
        }
    }, [selectedProvince, includeCity, onCityChange]);

    const handleProvinceChange = (value: string) => {
        onProvinceChange(value);
    };

    const handleCityChange = (value: string) => {
        if (onCityChange) {
            onCityChange(value);
        }
    };

    return (
        <div className="space-y-4">
            {/* Province Selector */}
            <div className="space-y-2">
                <Label htmlFor="province">
                    Provinsi {required && <span className="text-red-500">*</span>}
                </Label>
                <Select
                    value={selectedProvince}
                    onValueChange={handleProvinceChange}
                    disabled={isLoadingProvinces}
                >
                    <SelectTrigger className={provinceError ? 'border-red-500' : ''}>
                        <SelectValue
                            placeholder={isLoadingProvinces ? "Memuat provinsi..." : "Pilih Provinsi"}
                        />
                    </SelectTrigger>
                    <SelectContent>
                        {isLoadingProvinces ? (
                            <SelectItem value="" disabled>
                                Memuat provinsi...
                            </SelectItem>
                        ) : (
                            provinces.map((province) => (
                                <SelectItem key={province} value={province}>
                                    {province}
                                </SelectItem>
                            ))
                        )}
                    </SelectContent>
                </Select>
                {provinceError && (
                    <p className="text-sm text-red-500">{provinceError}</p>
                )}
            </div>

            {/* City Selector (Optional) */}
            {includeCity && (
                <div className="space-y-2">
                    <Label htmlFor="city">
                        Kota/Kabupaten {required && <span className="text-red-500">*</span>}
                    </Label>
                    <Select
                        value={selectedCity}
                        onValueChange={handleCityChange}
                        disabled={isLoadingCities || !selectedProvince}
                    >
                        <SelectTrigger className={cityError ? 'border-red-500' : ''}>
                            <SelectValue
                                placeholder={
                                    !selectedProvince
                                        ? "Pilih provinsi terlebih dahulu"
                                        : isLoadingCities
                                        ? "Memuat kota..."
                                        : "Pilih Kota/Kabupaten"
                                }
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {isLoadingCities ? (
                                <SelectItem value="" disabled>
                                    Memuat kota...
                                </SelectItem>
                            ) : cities.length === 0 ? (
                                <SelectItem value="" disabled>
                                    {selectedProvince ? "Tidak ada data kota" : "Pilih provinsi terlebih dahulu"}
                                </SelectItem>
                            ) : (
                                cities.map((city) => (
                                    <SelectItem key={city} value={city}>
                                        {city}
                                    </SelectItem>
                                ))
                            )}
                        </SelectContent>
                    </Select>
                    {cityError && (
                        <p className="text-sm text-red-500">{cityError}</p>
                    )}
                </div>
            )}
        </div>
    );
}
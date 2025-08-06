<?php

namespace App\Services;

use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Village;

class IndonesiaDataService
{
    /**
     * Get all provinces
     */
    public static function getProvinces(): array
    {
        return Province::orderBy('name')->pluck('name', 'name')->toArray();
    }

    /**
     * Get provinces as array of values (for select options)
     */
    public static function getProvincesArray(): array
    {
        return Province::orderBy('name')->pluck('name')->toArray();
    }

        /**
     * Get cities by province
     */
    public static function getCitiesByProvince(string $provinceName): array
    {
        $province = Province::where('name', $provinceName)->first();

        if (!$province) {
            return [];
        }

        return City::where('province_code', $province->code)
            ->orderBy('name')
            ->pluck('name', 'name')
            ->toArray();
    }

    /**
     * Get cities array by province
     */
    public static function getCitiesArrayByProvince(string $provinceName): array
    {
        $province = Province::where('name', $provinceName)->first();

        if (!$province) {
            return [];
        }

        return City::where('province_code', $province->code)
            ->orderBy('name')
            ->pluck('name')
            ->toArray();
    }

        /**
     * Get districts by city
     */
    public static function getDistrictsByCity(string $cityName): array
    {
        $city = City::where('name', $cityName)->first();

        if (!$city) {
            return [];
        }

        return District::where('city_code', $city->code)
            ->orderBy('name')
            ->pluck('name', 'name')
            ->toArray();
    }

    /**
     * Get villages by district
     */
    public static function getVillagesByDistrict(string $districtName): array
    {
        $district = District::where('name', $districtName)->first();

        if (!$district) {
            return [];
        }

        return Village::where('district_code', $district->code)
            ->orderBy('name')
            ->pluck('name', 'name')
            ->toArray();
    }

    /**
     * Search cities by name
     */
    public static function searchCities(string $query, int $limit = 10): array
    {
        return City::where('name', 'LIKE', "%{$query}%")
            ->limit($limit)
            ->get()
            ->map(function ($city) {
                $province = Province::where('code', $city->province_code)->first();
                return [
                    'id' => $city->id,
                    'name' => $city->name,
                    'province' => $province ? $province->name : '',
                    'full_name' => $city->name . ', ' . ($province ? $province->name : ''),
                ];
            })
            ->toArray();
    }

    /**
     * Validate if province exists
     */
    public static function isValidProvince(string $provinceName): bool
    {
        return Province::where('name', $provinceName)->exists();
    }

        /**
     * Validate if city exists in province
     */
    public static function isValidCity(string $cityName, string $provinceName): bool
    {
        $province = Province::where('name', $provinceName)->first();

        if (!$province) {
            return false;
        }

        return City::where('name', $cityName)
            ->where('province_code', $province->code)
            ->exists();
    }

    /**
     * Get province ID by name
     */
    public static function getProvinceId(string $provinceName): ?int
    {
        $province = Province::where('name', $provinceName)->first();
        return $province ? $province->id : null;
    }

        /**
     * Get city ID by name and province
     */
    public static function getCityId(string $cityName, string $provinceName): ?int
    {
        $province = Province::where('name', $provinceName)->first();

        if (!$province) {
            return null;
        }

        $city = City::where('name', $cityName)
            ->where('province_code', $province->code)
            ->first();

        return $city ? $city->id : null;
    }
}

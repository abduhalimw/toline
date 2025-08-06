<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\IndonesiaDataService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class IndonesiaController extends Controller
{
    /**
     * Get all provinces
     */
    public function provinces(): JsonResponse
    {
        try {
            $provinces = IndonesiaDataService::getProvincesArray();

            return response()->json([
                'success' => true,
                'data' => $provinces
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data provinsi',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get cities by province
     */
    public function cities(Request $request): JsonResponse
    {
        $request->validate([
            'province' => 'required|string'
        ]);

        try {
            $cities = IndonesiaDataService::getCitiesArrayByProvince($request->province);

            return response()->json([
                'success' => true,
                'data' => $cities
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data kota',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get districts by city
     */
    public function districts(Request $request): JsonResponse
    {
        $request->validate([
            'city' => 'required|string'
        ]);

        try {
            $districts = IndonesiaDataService::getDistrictsByCity($request->city);

            return response()->json([
                'success' => true,
                'data' => array_values($districts)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data kecamatan',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get villages by district
     */
    public function villages(Request $request): JsonResponse
    {
        $request->validate([
            'district' => 'required|string'
        ]);

        try {
            $villages = IndonesiaDataService::getVillagesByDistrict($request->district);

            return response()->json([
                'success' => true,
                'data' => array_values($villages)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data desa',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search cities
     */
    public function searchCities(Request $request): JsonResponse
    {
        $request->validate([
            'query' => 'required|string|min:2',
            'limit' => 'nullable|integer|min:1|max:50'
        ]);

                try {
            $cities = IndonesiaDataService::searchCities(
                $request->get('query'),
                $request->get('limit', 10)
            );

            return response()->json([
                'success' => true,
                'data' => $cities
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mencari data kota',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validate province
     */
    public function validateProvince(Request $request): JsonResponse
    {
        $request->validate([
            'province' => 'required|string'
        ]);

        try {
            $isValid = IndonesiaDataService::isValidProvince($request->province);

            return response()->json([
                'success' => true,
                'data' => [
                    'is_valid' => $isValid,
                    'province' => $request->province
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memvalidasi provinsi',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Validate city in province
     */
    public function validateCity(Request $request): JsonResponse
    {
        $request->validate([
            'city' => 'required|string',
            'province' => 'required|string'
        ]);

        try {
            $isValid = IndonesiaDataService::isValidCity($request->city, $request->province);

            return response()->json([
                'success' => true,
                'data' => [
                    'is_valid' => $isValid,
                    'city' => $request->city,
                    'province' => $request->province
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal memvalidasi kota',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}

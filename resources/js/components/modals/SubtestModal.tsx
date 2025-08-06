import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { makeRequestWithCSRFRetry, isCSRFError } from '@/lib/csrf';

interface Subtest {
  id?: number;
  name: string;
  description?: string;
  duration_minutes: number;
  passing_score?: number;
  order_number: number;
  question_bank_id?: number;
}

interface QuestionBank {
  id: number;
  name: string;
  description?: string;
  total_questions: number;
  difficulty_level: string;
  difficulty_label: string;
  question_type: string;
  question_type_label: string;
  time_limit?: number;
  formatted_time_limit: string;
  subject: {
    id: number;
    name: string;
    color: string;
    code: string;
  };
  creator: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface SubtestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tryoutId: number;
  tryoutTitle: string;
  subtest?: Subtest | null;
  mode: 'create' | 'edit';
  nextOrderNumber?: number;
  availableQuestionBanks?: QuestionBank[];
}

export default function SubtestModal({
  isOpen,
  onClose,
  onSuccess,
  tryoutId,
  tryoutTitle,
  subtest = null,
  mode = 'create',
  nextOrderNumber = 1,
  availableQuestionBanks = []
}: SubtestModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<Subtest>({
    name: '',
    description: '',
    duration_minutes: 60,
    passing_score: 70,
    order_number: nextOrderNumber,
    question_bank_id: undefined
  });

  // Debug modal state changes
  useEffect(() => {
    console.log('SubtestModal: Modal state changed', {
      isOpen,
      mode,
      isSubmitting,
      hasSubtest: !!subtest,
      formDataName: formData.name
    });
  }, [isOpen, mode, isSubmitting, subtest, formData.name]);

  // Reset form when modal opens/closes or subtest changes
  useEffect(() => {
    console.log('SubtestModal: useEffect triggered for form reset', {
      isOpen,
      mode,
      subtest: !!subtest,
      nextOrderNumber,
      subtestData: subtest ? {
        id: subtest.id,
        name: subtest.name,
        question_bank_id: subtest.question_bank_id
      } : null
    });

    if (isOpen) {
      if (mode === 'edit' && subtest) {
        console.log('SubtestModal: Setting form data for edit mode', {
          subtest,
          question_bank_id: subtest.question_bank_id
        });
        setFormData({
          id: subtest.id,
          name: subtest.name,
          description: subtest.description || '',
          duration_minutes: subtest.duration_minutes,
          passing_score: subtest.passing_score || 70,
          order_number: subtest.order_number,
          question_bank_id: subtest.question_bank_id || undefined
        });
      } else {
        console.log('SubtestModal: Setting form data for create mode');
        setFormData({
          name: '',
          description: '',
          duration_minutes: 60,
          passing_score: 70,
          order_number: nextOrderNumber,
          question_bank_id: undefined
        });
      }
    }
  }, [isOpen, mode, subtest, nextOrderNumber]);

  // Handle ESC key
  useEffect(() => {
    console.log('SubtestModal: Setting up ESC key handler', { isOpen, isSubmitting });

    const handleEscape = (e: KeyboardEvent) => {
      console.log('SubtestModal: Key pressed:', e.key, { isOpen, isSubmitting });

      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        console.log('SubtestModal: ESC key triggered modal close');
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    if (isOpen) {
      console.log('SubtestModal: Adding ESC key listener');
      document.addEventListener('keydown', handleEscape, true); // Use capture phase
      document.body.style.overflow = 'hidden';
    }

    return () => {
      console.log('SubtestModal: Cleaning up ESC key listener');
      document.removeEventListener('keydown', handleEscape, true);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isSubmitting, onClose]);

  const handleFormChange = (field: keyof Subtest, value: string | number | undefined) => {
    console.log('SubtestModal: Form field changed:', field, value);
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      console.log('SubtestModal: New form data after change:', newData);
      return newData;
    });
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) {
      return 'Nama subtest harus diisi';
    }

    if (formData.duration_minutes < 1) {
      return 'Durasi minimal 1 menit';
    }

    const passingScore = formData.passing_score || 0;
    if (passingScore < 0 || passingScore > 100) {
      return 'Nilai lulus harus antara 0-100';
    }

    if (formData.order_number < 1) {
      return 'Urutan harus minimal 1';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    console.log('SubtestModal: Starting form submission', { mode, formData });

    // Client-side validation
    const validationError = validateForm();
    if (validationError) {
      console.log('SubtestModal: Validation failed', validationError);
      Swal.fire({
        title: 'Error!',
        text: validationError,
        icon: 'error',
        confirmButtonText: 'OK'
      });
      return;
    }

    setIsSubmitting(true);
    console.log('SubtestModal: Form submission started');

    // Show loading with timeout warning
    Swal.fire({
      title: mode === 'create' ? 'Menyimpan...' : 'Memperbarui...',
      text: mode === 'create' ? 'Sedang membuat subtest baru' : 'Sedang memperbarui subtest',
      icon: 'info',
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      console.log('SubtestModal: Making API request');

      // Add timeout to the request
      const requestPromise = makeRequestWithCSRFRetry(async () => {
        if (mode === 'create') {
          console.log('SubtestModal: POST request to create subtest');
          return await axios.post(route('admin.subtests.store'), {
            tryout_id: tryoutId,
            ...formData
          }, {
            timeout: 30000 // 30 seconds timeout
          });
        } else {
          console.log('SubtestModal: PUT request to update subtest');
          return await axios.put(route('admin.subtests.update', formData.id), {
            ...formData
          }, {
            timeout: 30000 // 30 seconds timeout
          });
        }
      });

      // Add a timeout wrapper
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          console.log('SubtestModal: Request timeout reached');
          reject(new Error('Request timeout. Proses memakan waktu terlalu lama.'));
        }, 35000); // 35 seconds (slightly longer than axios timeout)
      });

      const response = await Promise.race([requestPromise, timeoutPromise]);
      console.log('SubtestModal: Request completed', response);

      if (response && typeof response === 'object' && 'data' in response &&
          (response as any).data && (response as any).data.success) {
        console.log('SubtestModal: Success response received');
        // Success
        await Swal.fire({
          title: 'Berhasil!',
          text: (response as any).data.message,
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });

        // Close modal and trigger success callback
        console.log('SubtestModal: Closing modal and triggering success callback');
        handleClose();
        onSuccess();
      } else {
        console.log('SubtestModal: Unexpected response format', response);
        const responseData = (response as any)?.data;
        throw new Error(responseData?.message || `Gagal ${mode === 'create' ? 'membuat' : 'memperbarui'} subtest`);
      }
    } catch (error: unknown) {
      console.error(`SubtestModal: Error ${mode === 'create' ? 'creating' : 'updating'} subtest:`, error);

      let errorMessage = `Gagal ${mode === 'create' ? 'membuat' : 'memperbarui'} subtest`;

      // Handle timeout specifically
      if (error && typeof error === 'object' && 'message' in error &&
          (error.message as string).includes('timeout')) {
        console.log('SubtestModal: Timeout error detected');
        errorMessage = 'Proses memakan waktu terlalu lama. Silakan coba lagi atau periksa koneksi internet Anda.';
      }
      // Check if it's a CSRF error that couldn't be auto-resolved
      else if (isCSRFError(error)) {
        console.log('SubtestModal: CSRF error detected');
        errorMessage = 'Sesi telah berakhir. Halaman akan dimuat ulang...';
        Swal.fire({
          title: 'Sesi Berakhir',
          text: errorMessage,
          icon: 'warning',
          confirmButtonText: 'OK'
        }).then(() => {
          window.location.reload();
        });
        return;
      }
      else if (error && typeof error === 'object' && 'response' in error) {
        const response = (error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }).response;
        if (response?.data?.message) {
          errorMessage = response.data.message;
        } else if (response?.data?.errors) {
          const errors = Object.values(response.data.errors).flat();
          errorMessage = errors.join(', ');
        }
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = (error as { message: string }).message;
      }

      console.log('SubtestModal: Showing error message', errorMessage);
      Swal.fire({
        title: 'Error!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      console.log('SubtestModal: Resetting submission state');
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    console.log('SubtestModal: handleClose called', { isSubmitting });
    if (!isSubmitting) {
      console.log('SubtestModal: Closing modal via handleClose');
      onClose();
    } else {
      console.log('SubtestModal: Close prevented - currently submitting');
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    console.log('SubtestModal: Backdrop clicked', {
      isCurrentTarget: e.target === e.currentTarget,
      isSubmitting
    });

    if (e.target === e.currentTarget && !isSubmitting) {
      console.log('SubtestModal: Closing modal via backdrop click');
      handleClose();
    } else {
      console.log('SubtestModal: Backdrop click ignored');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-auto my-6 px-4">
        <div className="relative flex flex-col w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl outline-none focus:outline-none">
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {mode === 'create' ? 'Tambah Subtest Baru' : 'Edit Subtest'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {mode === 'create'
                  ? `Buat subtest baru untuk tryout "${tryoutTitle}"`
                  : `Edit subtest "${formData.name}" pada tryout "${tryoutTitle}"`
                }
              </p>
            </div>
            <button
              className="p-1 ml-auto bg-transparent border-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-3xl leading-none font-semibold outline-none focus:outline-none"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="relative p-6 flex-auto">
            <form
              onSubmit={(e) => {
                console.log('SubtestModal: Form submit event triggered');
                handleSubmit(e);
              }}
              className="space-y-4"
              onKeyDown={(e) => {
                console.log('SubtestModal: Key pressed in form:', e.key);

                // Prevent Enter key from submitting form accidentally
                if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type !== 'submit') {
                  console.log('SubtestModal: Preventing Enter key submission');
                  e.preventDefault();
                }
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="subtest-name">Nama Subtest *</Label>
                <Input
                  id="subtest-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="Masukkan nama subtest"
                  required
                  disabled={isSubmitting}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtest-description">Deskripsi</Label>
                <Textarea
                  id="subtest-description"
                  value={formData.description}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Deskripsi subtest (opsional)"
                  rows={3}
                  disabled={isSubmitting}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subtest-duration">Durasi (menit) *</Label>
                  <Input
                    id="subtest-duration"
                    type="number"
                    min="1"
                    value={formData.duration_minutes || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      console.log('SubtestModal: Duration input changed:', value);

                      // Handle empty string or invalid input
                      if (value === '' || value === '0') {
                        handleFormChange('duration_minutes', 1);
                      } else {
                        const numValue = parseInt(value);
                        if (!isNaN(numValue) && numValue > 0) {
                          handleFormChange('duration_minutes', numValue);
                        }
                      }
                    }}
                    onBlur={(e) => {
                      // Ensure minimum value on blur
                      const value = parseInt(e.target.value);
                      if (isNaN(value) || value < 1) {
                        console.log('SubtestModal: Duration corrected to minimum value');
                        handleFormChange('duration_minutes', 1);
                      }
                    }}
                    required
                    disabled={isSubmitting}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subtest-passing-score">Nilai Lulus (%) *</Label>
                  <Input
                    id="subtest-passing-score"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.passing_score || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      console.log('SubtestModal: Passing score input changed:', value);

                      // Handle empty string
                      if (value === '') {
                        handleFormChange('passing_score', 0);
                      } else {
                        const numValue = parseInt(value);
                        if (!isNaN(numValue) && numValue >= 0 && numValue <= 100) {
                          handleFormChange('passing_score', numValue);
                        }
                      }
                    }}
                    onBlur={(e) => {
                      // Ensure valid range on blur
                      const value = parseInt(e.target.value);
                      if (isNaN(value) || value < 0) {
                        console.log('SubtestModal: Passing score corrected to 0');
                        handleFormChange('passing_score', 0);
                      } else if (value > 100) {
                        console.log('SubtestModal: Passing score corrected to 100');
                        handleFormChange('passing_score', 100);
                      }
                    }}
                    required
                    disabled={isSubmitting}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtest-order">Urutan</Label>
                <Input
                  id="subtest-order"
                  type="number"
                  min="1"
                  value={formData.order_number || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    console.log('SubtestModal: Order input changed:', value);

                    // Handle empty string or invalid input
                    if (value === '' || value === '0') {
                      handleFormChange('order_number', 1);
                    } else {
                      const numValue = parseInt(value);
                      if (!isNaN(numValue) && numValue > 0) {
                        handleFormChange('order_number', numValue);
                      }
                    }
                  }}
                  onBlur={(e) => {
                    // Ensure minimum value on blur
                    const value = parseInt(e.target.value);
                    if (isNaN(value) || value < 1) {
                      console.log('SubtestModal: Order corrected to minimum value');
                      handleFormChange('order_number', 1);
                    }
                  }}
                  disabled={isSubmitting}
                  className="w-full"
                />
              </div>

              {/* Question Bank Selection - Show for both create and edit modes */}
              {availableQuestionBanks.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="question-bank">Bank Soal</Label>
                  <select
                    id="question-bank"
                    value={formData.question_bank_id || ''}
                    onChange={(e) => {
                      console.log('SubtestModal: Question bank select changed:', e.target.value);
                      handleFormChange('question_bank_id', e.target.value ? parseInt(e.target.value) : undefined);
                    }}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="">Pilih Bank Soal (Opsional)</option>
                    {availableQuestionBanks.map((questionBank) => (
                      <option key={questionBank.id} value={questionBank.id}>
                        {questionBank.name} - {questionBank.subject.name} ({questionBank.total_questions} soal)
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {mode === 'create'
                      ? 'Pilih bank soal yang sudah tersedia untuk mengisi subtest ini'
                      : 'Ubah bank soal yang digunakan untuk subtest ini'
                    }
                  </p>
                  {/* Debug info */}
                  {/* <div className="text-xs text-gray-400 border p-2 rounded">
                    Debug: Current question_bank_id = {formData.question_bank_id || 'undefined'}
                    <br />
                    Available banks: {availableQuestionBanks.length}
                  </div> */}
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end pt-6 border-t border-gray-200 dark:border-gray-700 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? (mode === 'create' ? 'Menyimpan...' : 'Memperbarui...')
                    : (mode === 'create' ? 'Simpan Subtest' : 'Perbarui Subtest')
                  }
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

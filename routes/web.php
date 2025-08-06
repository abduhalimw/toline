<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Import all controllers
use App\Http\Controllers\Admin\{
    UserController as AdminUserController,
    RoleController as AdminRoleController,
    TryoutController as AdminTryoutController,
    SubtestController as AdminSubtestController,
    PermissionController as AdminPermissionController,
    VideoController,
    PtnController,
    ClassController
};

use App\Http\Controllers\{
    DashboardController
};

use App\Http\Controllers\Admin\QuestionBankQuestionController;

use App\Http\Controllers\Guest\TryoutController as GuestTryoutController;
use App\Http\Controllers\Premium\TryoutController as PremiumTryoutController;

use App\Http\Controllers\Premium\{
    DashboardController as ControllersPremiumDashboardController,
    PremiumDashboardController,
    RecommendationController
};

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Main Dashboard Route (role-based redirection handled in middleware)
Route::middleware(['auth', 'verified', 'dashboard.redirect'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Guest Dashboard Route
Route::middleware(['auth', 'role:guest'])->prefix('guest')->name('guest.')->group(function () {
    Route::get('/dashboard', [App\Http\Controllers\Guest\DashboardController::class, 'index'])->name('dashboard');
});

// Guest Tryout Routes
Route::middleware(['auth'])->prefix('guest')->name('guest.')->group(function () {
    Route::get('/tryouts', [GuestTryoutController::class, 'index'])->name('tryouts.index');
    Route::get('/tryouts/{tryout}', [GuestTryoutController::class, 'show'])->name('tryouts.show');
    Route::post('/tryouts/{tryout}/start', [GuestTryoutController::class, 'start'])->name('tryouts.start');
    Route::get('/tryouts/{tryout}/work/{session}', [GuestTryoutController::class, 'work'])->name('tryouts.work');
    Route::post('/tryouts/{tryout}/work/{session}/save-answer', [GuestTryoutController::class, 'saveAnswer'])->name('tryouts.save-answer');
    Route::post('/tryouts/{tryout}/work/{session}/submit', [GuestTryoutController::class, 'submit'])->name('tryouts.submit');
    Route::get('/tryouts/{tryout}/result/{session}', [GuestTryoutController::class, 'result'])->name('tryouts.result');

    Route::get('/news-events', [App\Http\Controllers\Guest\NewsEventController::class, 'index'])->name('news-events.index');
    Route::get('/news-events/{newsEvent}', [App\Http\Controllers\Guest\NewsEventController::class, 'show'])->name('news-events.show');

    // Guest PTN Routes (Public Access)
    Route::get('/ptns', [App\Http\Controllers\Guest\PtnController::class, 'index'])->name('ptns.index');
    Route::get('/ptns/{ptn}', [App\Http\Controllers\Guest\PtnController::class, 'show'])->name('ptns.show');

    // Guest Video Routes (Preview Access)
    Route::get('/videos', [App\Http\Controllers\Guest\VideoController::class, 'index'])->name('videos.index');
    Route::get('/videos/{video}', [App\Http\Controllers\Guest\VideoController::class, 'show'])->name('videos.show');
});


// Premium Routes
Route::middleware(['auth', 'role:premium'])->prefix('premium')->name('premium.')->group(function () {
    // Dashboard
    Route::get('/dashboard', [ControllersPremiumDashboardController::class, 'index'])->name('dashboard');

    // Tryouts
    Route::get('/tryouts', [PremiumTryoutController::class, 'index'])->name('tryouts.index');
    Route::get('/tryouts/{tryout}', [PremiumTryoutController::class, 'show'])->name('tryouts.show');
    Route::post('/tryouts/{tryout}/start', [PremiumTryoutController::class, 'start'])->name('tryouts.start');
    Route::get('/tryouts/{tryout}/work/{session}', [PremiumTryoutController::class, 'work'])->name('tryouts.work');

    // Work session API routes
    Route::post('/tryouts/{tryout}/work/{session}/save-answer', [PremiumTryoutController::class, 'saveAnswer'])->name('tryouts.save-answer');
    Route::post('/tryouts/{tryout}/work/{session}/mark-question', [PremiumTryoutController::class, 'markQuestion'])->name('tryouts.mark-question');
    Route::get('/tryouts/{tryout}/work/{session}/progress', [PremiumTryoutController::class, 'getProgress'])->name('tryouts.progress');
    Route::post('/tryouts/{tryout}/work/{session}/submit', [PremiumTryoutController::class, 'submit'])->name('tryouts.submit');
    Route::post('/tryouts/{tryout}/work/{session}/update-timers', [PremiumTryoutController::class, 'updateTimers'])->name('tryouts.update-timers');

    Route::get('/tryouts/{tryout}/result/{session}', [PremiumTryoutController::class, 'result'])->name('tryouts.result');
    Route::get('/tryouts/{tryout}/review/{session}', [PremiumTryoutController::class, 'review'])->name('tryouts.review');
    Route::get('/tryouts/{tryout}/preview/{session}', [PremiumTryoutController::class, 'preview'])->name('tryouts.preview');
    Route::post('/tryouts/{tryout}/result/{session}/download', [PremiumTryoutController::class, 'downloadReport'])->name('tryouts.download-report');

    // Premium PTN Routes
    Route::get('/ptns', [App\Http\Controllers\Premium\PtnController::class, 'index'])->name('ptns.index');
    Route::get('/ptns/{ptn}', [App\Http\Controllers\Premium\PtnController::class, 'show'])->name('ptns.show');

    // Premium News & Events Routes
    Route::get('/news-events', [App\Http\Controllers\Premium\NewsEventController::class, 'index'])->name('news-events.index');
    Route::get('/news-events/{newsEvent}', [App\Http\Controllers\Premium\NewsEventController::class, 'show'])->name('news-events.show');

    // Premium History Test Routes
    Route::get('/history-test', [App\Http\Controllers\Premium\HistoryTestController::class, 'index'])->name('history.index');
    Route::get('/history-test/{session}', [App\Http\Controllers\Premium\HistoryTestController::class, 'show'])->name('history.show');

    // Premium Video Routes
    Route::get('/videos', [App\Http\Controllers\Premium\VideoController::class, 'index'])->name('videos.index');
    Route::get('/videos/{video}', [App\Http\Controllers\Premium\VideoController::class, 'show'])->name('videos.show');
    Route::post('/videos/{video}/update-progress', [App\Http\Controllers\Premium\VideoController::class, 'updateProgress'])->name('videos.updateProgress');
    Route::get('/videos/history', [App\Http\Controllers\Premium\VideoController::class, 'history'])->name('videos.history');

    // Premium PTN Recommendation Routes
    Route::get('/recommendations', [RecommendationController::class, 'index'])->name('recommendations.index');
    Route::get('/recommendations/{ptn}', [RecommendationController::class, 'show'])->name('recommendations.show');
});

// Admin Routes
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    // Admin Dashboard
    Route::get('/dashboard', [App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('dashboard');

    // User Management Routes
    Route::resource('users', AdminUserController::class);
    Route::post('users/bulk-action', [AdminUserController::class, 'bulkAction'])->name('users.bulk-action');
    Route::get('users/export', [AdminUserController::class, 'export'])->name('users.export');
    Route::delete('users/{user}/avatar', [AdminUserController::class, 'deleteAvatar'])->name('users.delete-avatar');

    // Role Management Routes
    Route::resource('roles', AdminRoleController::class);
    Route::post('roles/bulk-action', [AdminRoleController::class, 'bulkAction'])->name('roles.bulk-action');
    Route::get('roles/export', [AdminRoleController::class, 'export'])->name('roles.export');
    Route::patch('roles/{role}/permissions', [AdminRoleController::class, 'updatePermissions'])->name('roles.update-permissions');

    // Tryout Management Routes
    Route::resource('tryouts', AdminTryoutController::class);
    Route::post('tryouts/bulk-action', [AdminTryoutController::class, 'bulkAction'])->name('tryouts.bulk-action');
    Route::get('tryouts/export', [AdminTryoutController::class, 'export'])->name('tryouts.export');
    Route::post('tryouts/{tryout}/publish', [AdminTryoutController::class, 'publish'])->name('tryouts.publish');
    Route::get('tryouts/{tryout}/delete', [AdminTryoutController::class, 'deleteAction'])->name('tryouts.delete');
    Route::post('tryouts/{tryout}/add-subtest', [AdminTryoutController::class, 'addExistingSubtest'])->name('tryouts.add-subtest');

    // Subtest Management Routes (Nested under Tryouts)
    Route::get('tryouts/{tryout}/subtests', [AdminSubtestController::class, 'index'])->name('tryouts.subtests.index');
    Route::get('tryouts/{tryout}/subtests/create', [AdminSubtestController::class, 'create'])->name('tryouts.subtests.create');
    Route::post('tryouts/{tryout}/subtests', [AdminSubtestController::class, 'store'])->name('tryouts.subtests.store');
    Route::get('tryouts/{tryout}/subtests/{subtest}', [AdminSubtestController::class, 'show'])->name('tryouts.subtests.show');
    Route::get('tryouts/{tryout}/subtests/{subtest}/edit', [AdminSubtestController::class, 'edit'])->name('tryouts.subtests.edit');
    Route::put('tryouts/{tryout}/subtests/{subtest}', [AdminSubtestController::class, 'update'])->name('tryouts.subtests.update');
    Route::delete('tryouts/{tryout}/subtests/{subtest}', [AdminSubtestController::class, 'destroy'])->name('tryouts.subtests.destroy');

    // Standalone Subtest Management Routes (for flexibility)
    Route::get('subtests', [AdminSubtestController::class, 'index'])->name('subtests.index');
    Route::get('subtests/create', [AdminSubtestController::class, 'create'])->name('subtests.create');
    Route::post('subtests', [AdminSubtestController::class, 'store'])->name('subtests.store');
    Route::get('subtests/{subtest}', [AdminSubtestController::class, 'show'])->name('subtests.show');
    Route::get('subtests/{subtest}/questions', [AdminSubtestController::class, 'showQuestions'])->name('subtests.questions');
    Route::get('subtests/{subtest}/edit', [AdminSubtestController::class, 'edit'])->name('subtests.edit');
    Route::put('subtests/{subtest}', [AdminSubtestController::class, 'update'])->name('subtests.update');
    Route::delete('subtests/{subtest}', [AdminSubtestController::class, 'destroy'])->name('subtests.destroy');
    Route::get('subtests/{subtest}/delete', [AdminSubtestController::class, 'deleteAction'])->name('subtests.delete');

    // Permission Management Routes
    Route::resource('permissions', AdminPermissionController::class);
    Route::post('permissions/bulk-action', [AdminPermissionController::class, 'bulkAction'])->name('permissions.bulk-action');
    Route::get('permissions/export', [AdminPermissionController::class, 'export'])->name('permissions.export');

    // Video Management Routes
    Route::resource('videos', VideoController::class);
    Route::post('videos/bulk-action', [VideoController::class, 'bulkAction'])->name('videos.bulk-action');
    Route::get('videos/export', [VideoController::class, 'export'])->name('videos.export');
    Route::post('videos/{video}/publish', [VideoController::class, 'publish'])->name('videos.publish');
    Route::post('videos/{video}/unpublish', [VideoController::class, 'unpublish'])->name('videos.unpublish');

    // PTN Management Routes
    Route::resource('ptns', PtnController::class);
    Route::post('ptns/bulk-action', [PtnController::class, 'bulkAction'])->name('ptns.bulk-action');
    Route::get('ptns/export', [PtnController::class, 'export'])->name('ptns.export');

    // News Events Management Routes
    Route::resource('news-events', App\Http\Controllers\Admin\NewsEventController::class);
    Route::post('news-events/bulk-action', [App\Http\Controllers\Admin\NewsEventController::class, 'bulkAction'])->name('news-events.bulk-action');
    Route::post('news-events/{newsEvent}/publish', [App\Http\Controllers\Admin\NewsEventController::class, 'publish'])->name('news-events.publish');
    Route::post('news-events/{newsEvent}/unpublish', [App\Http\Controllers\Admin\NewsEventController::class, 'unpublish'])->name('news-events.unpublish');

    // Class Management Routes
    Route::resource('classes', ClassController::class);
    Route::post('classes/bulk-action', [ClassController::class, 'bulkAction'])->name('classes.bulk-action');
    Route::get('classes/export', [ClassController::class, 'export'])->name('classes.export');
    Route::post('classes/{class}/members', [ClassController::class, 'addMember'])->name('classes.add-member');
    Route::delete('classes/{class}/members/{member}', [ClassController::class, 'removeMember'])->name('classes.remove-member');
    Route::patch('classes/{class}/members/{member}/status', [ClassController::class, 'updateMemberStatus'])->name('classes.update-member-status');

    // Subject Management Routes
    Route::resource('subjects', App\Http\Controllers\Admin\SubjectController::class);
    Route::post('subjects/bulk-action', [App\Http\Controllers\Admin\SubjectController::class, 'bulkAction'])->name('subjects.bulk-action');
    Route::get('subjects/export', [App\Http\Controllers\Admin\SubjectController::class, 'export'])->name('subjects.export');

    // Question Bank Management Routes
    Route::resource('question-banks', App\Http\Controllers\Admin\QuestionBankController::class);
    Route::post('question-banks/bulk-action', [App\Http\Controllers\Admin\QuestionBankController::class, 'bulkAction'])->name('question-banks.bulk-action');
    Route::get('question-banks/export', [App\Http\Controllers\Admin\QuestionBankController::class, 'export'])->name('question-banks.export');

    // Question Bank Questions Management Routes
    Route::get('question-banks/{questionBank}/questions', [QuestionBankQuestionController::class, 'index'])->name('question-banks.questions.index');
    Route::get('question-banks/{questionBank}/questions/create', [QuestionBankQuestionController::class, 'create'])->name('question-banks.questions.create');
    Route::post('question-banks/{questionBank}/questions', [QuestionBankQuestionController::class, 'store'])->name('question-banks.questions.store');
    Route::get('question-banks/{questionBank}/questions/{question}', [QuestionBankQuestionController::class, 'show'])->name('question-banks.questions.show');
    Route::get('question-banks/{questionBank}/questions/{question}/edit', [QuestionBankQuestionController::class, 'edit'])->name('question-banks.questions.edit');
    Route::put('question-banks/{questionBank}/questions/{question}', [QuestionBankQuestionController::class, 'update'])->name('question-banks.questions.update');
    Route::delete('question-banks/{questionBank}/questions/{question}', [QuestionBankQuestionController::class, 'destroy'])->name('question-banks.questions.destroy');
    Route::post('question-banks/{questionBank}/questions/bulk-action', [QuestionBankQuestionController::class, 'bulkAction'])->name('question-banks.questions.bulk-action');
});

// API Routes for Indonesia Data
Route::prefix('api/indonesia')->name('api.indonesia.')->group(function () {
    Route::get('/provinces', [App\Http\Controllers\Api\IndonesiaController::class, 'provinces'])->name('provinces');
    Route::get('/cities', [App\Http\Controllers\Api\IndonesiaController::class, 'cities'])->name('cities');
    Route::get('/districts', [App\Http\Controllers\Api\IndonesiaController::class, 'districts'])->name('districts');
    Route::get('/villages', [App\Http\Controllers\Api\IndonesiaController::class, 'villages'])->name('villages');
    Route::get('/search-cities', [App\Http\Controllers\Api\IndonesiaController::class, 'searchCities'])->name('search-cities');
    Route::post('/validate-province', [App\Http\Controllers\Api\IndonesiaController::class, 'validateProvince'])->name('validate-province');
    Route::post('/validate-city', [App\Http\Controllers\Api\IndonesiaController::class, 'validateCity'])->name('validate-city');
});

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';

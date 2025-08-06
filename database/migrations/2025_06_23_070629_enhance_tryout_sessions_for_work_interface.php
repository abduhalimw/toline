<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tryout_sessions', function (Blueprint $table) {
            $table->json('question_order')->nullable()->after('status');
            $table->timestamp('finished_at')->nullable()->after('ended_at');
            $table->integer('duration_minutes')->nullable()->after('finished_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tryout_sessions', function (Blueprint $table) {
            $table->dropColumn(['question_order', 'finished_at', 'duration_minutes']);
        });
    }
};

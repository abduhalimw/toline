<?php

namespace App\Console\Commands;

use App\Http\Controllers\Premium\TryoutController;
use App\Models\TryoutSession;
use App\Models\TryoutResult;
use Illuminate\Console\Command;
use ReflectionClass;

class RecalculateShuffleResults extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tryout:recalculate-shuffle-results {--dry-run : Show what would be changed without making changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Recalculate tryout results that were affected by shuffle options bug';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $isDryRun = $this->option('dry-run');
        
        $this->info('🔍 Starting shuffle options bug fix process...');
        $this->info($isDryRun ? '🔍 DRY RUN MODE - No changes will be made' : '🔧 LIVE MODE - Changes will be applied');
        
        // Get all completed sessions with results
        $sessions = TryoutSession::where('status', 'completed')
            ->with(['userAnswers.question.options', 'tryoutResult'])
            ->get();
            
        $this->info("📊 Found {$sessions->count()} completed sessions to check");
        
        $fixedCount = 0;
        $skippedCount = 0;
        $errorCount = 0;
        
        $progressBar = $this->output->createProgressBar($sessions->count());
        
        foreach ($sessions as $session) {
            try {
                $this->info("\n🔍 Checking Session ID: {$session->id}");
                
                $oldResult = $session->tryoutResult;
                if (!$oldResult) {
                    $this->warn("⚠️  No TryoutResult found for session {$session->id}, skipping");
                    $skippedCount++;
                    $progressBar->advance();
                    continue;
                }
                
                $this->info("📋 Before: {$oldResult->correct_answers} correct, {$oldResult->earned_points} points, {$oldResult->getAccuracy()}%");
                
                // Use reflection to access private method
                $controller = new TryoutController();
                $reflection = new ReflectionClass($controller);
                $recalculateMethod = $reflection->getMethod('recalculateSessionResults');
                $recalculateMethod->setAccessible(true);
                
                // Get real-time results
                $realtimeResults = $recalculateMethod->invoke($controller, $session);
                
                // Check if there's a difference
                $correctAnswersDiff = $realtimeResults['correct_answers'] != $oldResult->correct_answers;
                $scoreDiff = $realtimeResults['total_score'] != $oldResult->earned_points;
                
                if ($correctAnswersDiff || $scoreDiff) {
                    $this->error("🐛 BUG DETECTED!");
                    $this->info("📋 After:  {$realtimeResults['correct_answers']} correct, {$realtimeResults['total_score']} points, {$realtimeResults['percentage']}%");
                    
                    if (!$isDryRun) {
                        // Recalculate and save corrected results
                        $calculateMethod = $reflection->getMethod('calculateTryoutResults');
                        $calculateMethod->setAccessible(true);
                        $calculateMethod->invoke($controller, $session);
                        
                        $this->info("✅ Results have been corrected and saved");
                    } else {
                        $this->info("🔍 Would fix this in live mode");
                    }
                    
                    $fixedCount++;
                } else {
                    $this->info("✅ No changes needed");
                    $skippedCount++;
                }
                
            } catch (\Exception $e) {
                $this->error("❌ Error processing session {$session->id}: " . $e->getMessage());
                $errorCount++;
            }
            
            $progressBar->advance();
        }
        
        $progressBar->finish();
        
        $this->info("\n\n📊 SUMMARY:");
        $this->info("🔧 Sessions fixed: {$fixedCount}");
        $this->info("✅ Sessions already correct: {$skippedCount}");
        $this->info("❌ Errors: {$errorCount}");
        
        if ($fixedCount > 0) {
            if ($isDryRun) {
                $this->warn("\n⚠️  Run without --dry-run to apply the fixes");
            } else {
                $this->info("\n🎉 All affected sessions have been fixed!");
                $this->info("💡 Users will now see correct results in their tryout results and preview pages");
            }
        } else {
            $this->info("\n✨ No sessions were affected by the shuffle options bug");
        }
        
        return 0;
    }
} 
import { NextRequest, NextResponse } from 'next/server';
import { createClient, isNotFoundError } from '@/utils/supabase/server';
import { createAdminClient, shouldUseAdminClient } from '@/utils/supabase/admin';
import { Category, CategoryWithQuestions } from '@/types/database';

// Utility function to generate slugs
function slugify(text: string): string {
  if (typeof text !== 'string') return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

// Removed convertCategoriesToLegacyFormat (will be fully removed if not used elsewhere after refactor)
// Removed convertQuestionsToLegacyFormat (will be fully removed if not used elsewhere after refactor)

export async function GET(request: NextRequest) {
  // Use admin client in development to bypass RLS
  const supabase = shouldUseAdminClient()
    ? createAdminClient()
    : await createClient();
  try {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get('categoryId');
    const topicId = url.searchParams.get('topicId');

    console.log(`API request - topicId: ${topicId}, categoryId: ${categoryId}`);

    // Path 1: categoryId and topicId are provided
    if (categoryId && topicId) {
      try {
        console.time('category-with-questions-query');

        const topicIdValue: string | number = topicId;
        // Simplified topicId resolution, assuming topicId from client is numeric or a valid slug/name for direct use if needed
        // For this path, we primarily need topicId for the categories.topic_id match.
        // If topicId is 'any', it's problematic for a specific category query. Assume valid topicId.

        const { data: categoryData, error: categoryError } = await supabase
          .from('categories')
          .select(`
            *,
            questions:questions(*)
          `)
          // Ensure topicIdValue is numeric if topic_id is an integer in DB.
          // Adjust if topicId can be a slug directly used in a join with topics table.
          .eq('topic_id', !isNaN(Number(topicIdValue)) ? Number(topicIdValue) : -1) // Fallback to -1 if topicId not numeric, adjust as needed
          .or(`id.eq.${!isNaN(Number(categoryId)) ? categoryId : -1},slug.eq.${categoryId},name.ilike.%${categoryId.replace(/-/g, ' ')}%`)
          .maybeSingle(); // Use maybeSingle to get one or null

        console.timeEnd('category-with-questions-query');

        if (categoryError) {
          console.error(`Error fetching category with questions from database for ${topicId}/${categoryId}:`, categoryError);
          // throw categoryError; // Or handle more gracefully
        }

        if (categoryData) {
          // Ensure questions is an array
          const questionsArray = Array.isArray(categoryData.questions) ? categoryData.questions : [];
          const responseData: CategoryWithQuestions = {
            ...categoryData,
            questions: questionsArray,
          };
          return NextResponse.json(responseData, {
            headers: {
              'Cache-Control': 'public, max-age=3600, s-maxage=3600',
            },
          });
        }

        return NextResponse.json(
          { error: 'Category not found', categoryId, topicId },
          { status: 404 }
        );
      } catch (error) {
        console.error(`Error loading questions for ${topicId}/${categoryId}:`, error);
        return NextResponse.json(
          { error: 'Failed to load questions', message: error instanceof Error ? error.message : String(error) },
          { status: 500 }
        );
      }
    }

    // Path 2: Only topicId is provided (and not 'any')
    if (topicId && topicId !== 'any') {
      try {
        console.time('categories-for-topic-query');
        let topicIdResolved: number;

        if (!isNaN(Number(topicId))) {
          topicIdResolved = Number(topicId);
        } else {
          const { data: topicData, error: topicError } = await supabase
            .from('topics')
            .select('id')
            .or(`name.eq.${topicId},slug.eq.${topicId}`) // Removed domain match since domain is now normalized
            .maybeSingle();

          if (topicError && !isNotFoundError(topicError)) {
            console.error(`Error fetching topic ID for ${topicId}:`, topicError);
            return NextResponse.json({ error: 'Content database unavailable' }, { status: 503 });
          }

          if (!topicData) {
            return NextResponse.json({ error: `Topic not found: ${topicId}` }, { status: 404 });
          }
          topicIdResolved = topicData.id;
        }

        const { data: categories, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .eq('topic_id', topicIdResolved)
          .order('created_at', { ascending: true });

        console.timeEnd('categories-for-topic-query');

        if (categoriesError) {
          console.error(`Error fetching categories for topic ${topicId}:`, categoriesError);
          return NextResponse.json(
            { error: 'Failed to load categories for topic from database', details: categoriesError.message || String(categoriesError) },
            { status: 500 }
          );
        }

        return NextResponse.json(categories || [], { // Return Category[] directly
          headers: {
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        });
      } catch (error) {
        console.error(`Error processing categories for topic ${topicId}:`, error);
        return NextResponse.json(
          { error: 'Failed to load categories for topic', details: error instanceof Error ? error.message : String(error) },
          { status: 500 }
        );
      }
    }

    // Path 3: No topicId, or topicId is 'any' (fetch all topics with their categories)
    // This path remains complex and uses legacy formatting. Review separately if needed.
    // For now, we assume DatabaseService calls will specify topicId or categoryId+topicId.
    try {
      console.time('all-topics-with-categories-query');
      const { data: joinData, error: joinError } = await supabase
        .from('topics')
        .select('id, name, slug, domains!inner(code), categories:categories(*)') // Updated to use domains join
        .order('created_at', { ascending: true });

      if (joinError) {
        console.error('Error fetching topics with categories:', joinError);
        throw joinError;
      }

      // Legacy processing for this path
      const categoriesByTopic: Record<string, any[]> = {};
      const convertCategoriesToLegacyFormat = (cats: Category[]) => cats.map(c => ({ id: slugify(c.name) || c.id.toString(), label: c.name }));


      for (const topic of joinData || []) {
        const key = slugify(topic.name) || topic.name; // Use slugified name as key
        categoriesByTopic[key] = convertCategoriesToLegacyFormat(topic.categories || []);
      }
      console.timeEnd('all-topics-with-categories-query');
      return NextResponse.json(categoriesByTopic, {
        headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
      });
    } catch (error) {
      console.error('Error processing all topics with categories request:', error);
      return NextResponse.json(
        { error: 'Failed to load all topics with categories', details: error instanceof Error ? error.message : String(error) },
        { status: 500 }
      );
    }

  } catch (error) { // Outermost catch block
    console.error('General error in categories API route:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

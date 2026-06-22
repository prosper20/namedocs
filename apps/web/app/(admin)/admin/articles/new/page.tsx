import { saveArticle } from '@/lib/cms/actions';
import { ArticleForm } from '@/components/cms/article-form';

export default function NewArticlePage() {
  const action = saveArticle.bind(null, null);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">New article</h1>
      <ArticleForm action={action} />
    </div>
  );
}

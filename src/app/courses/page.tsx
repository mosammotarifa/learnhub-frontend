import CourseCatalog from "@/components/courses/CourseCatalog";

const CoursesPage = () => {
  return (
    <main className="min-h-screen flex-1">
      <section className="bg-gradient-to-br from-indigo-50 to-blue-50 px-6 py-16">
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Explore Our Courses
          </h1>
          <p className="mt-4 text-slate-600">
            Discover courses and develop new skills with LearnHub.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <CourseCatalog />
      </section>
    </main>
  );
};

export default CoursesPage;
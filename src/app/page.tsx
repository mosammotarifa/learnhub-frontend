import FeaturedCourses from "@/components/courses/FeaturedCourses";
import HeroSection from "@/components/home/HeroSection";
import { getAllCourses } from "@/services/course.service";

const HomePage = async () => {
  const courses = await getAllCourses();

  return (
    <main className="flex-1">
      <HeroSection />

      <FeaturedCourses courses={courses} />
    </main>
  );
};

export default HomePage;
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'projects', views.ProjectViewSet, basename='project')
router.register(r'animations', views.AnimationTemplateViewSet, basename='animation')

urlpatterns = [
    path('', include(router.urls)),
    path('vectorize/', views.vectorize_image, name='vectorize'),
    path('process-image/', views.process_image, name='process-image'),
    path('generate-text-logo/', views.generate_text_logo, name='generate-text-logo'),
]


"""
URL configuration for logo_studio project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def api_root(request):
    """Vista raíz que muestra información sobre las rutas disponibles"""
    return JsonResponse({
        'message': 'Logo Animation Studio API',
        'version': '2.0.0',
        'endpoints': {
            'admin': '/admin/',
            'api': '/api/',
            'api_projects': '/api/projects/',
            'api_animations': '/api/animations/',
            'api_vectorize': '/api/vectorize/',
            'api_process_image': '/api/process-image/',
            'api_generate_text_logo': '/api/generate-text-logo/',
        },
        'frontend': 'http://localhost:3002' if settings.DEBUG else 'Production URL'
    })

urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)


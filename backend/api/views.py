from rest_framework import viewsets, status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
from django.http import JsonResponse
from .models import Project, AnimationTemplate
from .serializers import ProjectSerializer, AnimationTemplateSerializer
from .services import ImageProcessor, Vectorizer
import json


class ProjectViewSet(viewsets.ModelViewSet):
    """ViewSet para gestionar proyectos"""
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer

    def get_queryset(self):
        queryset = Project.objects.all()
        # Filtrar por usuario si está autenticado
        if self.request.user.is_authenticated:
            queryset = queryset.filter(user=self.request.user)
        return queryset


class AnimationTemplateViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet para obtener plantillas de animación"""
    queryset = AnimationTemplate.objects.filter(is_active=True)
    serializer_class = AnimationTemplateSerializer


@api_view(['POST'])
def vectorize_image(request):
    """API para vectorizar imágenes"""
    if 'image' not in request.FILES:
        return Response(
            {'error': 'No se proporcionó imagen'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    image_file = request.FILES['image']
    method = request.data.get('method', 'auto')
    
    try:
        vectorizer = Vectorizer()
        svg_paths = vectorizer.vectorize_from_file(image_file, method=method)
        
        return Response({
            'success': True,
            'paths': svg_paths,
            'count': len(svg_paths)
        })
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def process_image(request):
    """API para procesar imágenes (filtros, ajustes)"""
    if 'image' not in request.FILES:
        return Response(
            {'error': 'No se proporcionó imagen'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    image_file = request.FILES['image']
    operation = request.data.get('operation', 'grayscale')
    params = request.data.get('params', {})
    
    try:
        processor = ImageProcessor()
        result = processor.process(image_file, operation, **params)
        
        return Response({
            'success': True,
            'image_url': result
        })
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def generate_text_logo(request):
    """API para generar logo desde texto"""
    text = request.data.get('text', '')
    settings = request.data.get('settings', {})
    
    if not text:
        return Response(
            {'error': 'No se proporcionó texto'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        from .services import TextLogoGenerator
        generator = TextLogoGenerator()
        svg = generator.generate_from_text(text, settings)
        
        return Response({
            'success': True,
            'svg': svg
        })
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


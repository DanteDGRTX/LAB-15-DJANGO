from django.urls import path
from . import views

urlpatterns = [
    path('publico', views.publico, name='publico'),
    path('publico/', views.publico, name='publico_slash'),
    path('privado', views.privado, name='privado'),
    path('privado/', views.privado, name='privado_slash'),
]
